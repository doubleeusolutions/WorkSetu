-- ============================================================================
-- WorkSetu â€” Migration 0003: PostGIS Spatial Search, Transactional Hiring,
-- Double-Booking Prevention, Review Stats & Admin Analytics Functions
-- ============================================================================

-- 1. Validate booking status transitions & log history
CREATE OR REPLACE FUNCTION public.validate_booking_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  valid BOOLEAN := FALSE;
BEGIN
  IF TG_OP = 'INSERT' THEN
    RETURN NEW;
  END IF;

  IF NEW.status = OLD.status THEN
    RETURN NEW;
  END IF;

  valid := CASE OLD.status
    WHEN 'pending' THEN NEW.status IN ('negotiating', 'confirmed', 'cancelled')
    WHEN 'negotiating' THEN NEW.status IN ('confirmed', 'cancelled')
    WHEN 'confirmed' THEN NEW.status IN ('in_progress', 'cancelled', 'disputed')
    WHEN 'in_progress' THEN NEW.status IN ('completion_requested', 'completed', 'disputed', 'cancelled')
    WHEN 'completion_requested' THEN NEW.status IN ('completed', 'disputed')
    WHEN 'completed' THEN NEW.status IN ('disputed')
    WHEN 'disputed' THEN NEW.status IN ('completed', 'cancelled')
    ELSE FALSE
  END;

  IF NOT valid AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Invalid booking status transition from % to %', OLD.status, NEW.status;
  END IF;

  IF NEW.status = 'confirmed' AND OLD.status <> 'confirmed' THEN
    NEW.confirmed_at := COALESCE(NEW.confirmed_at, NOW());
  ELSIF NEW.status = 'in_progress' AND OLD.status <> 'in_progress' THEN
    NEW.started_at := COALESCE(NEW.started_at, NOW());
  ELSIF NEW.status = 'completion_requested' AND OLD.status <> 'completion_requested' THEN
    NEW.completion_requested_at := COALESCE(NEW.completion_requested_at, NOW());
  ELSIF NEW.status = 'completed' AND OLD.status <> 'completed' THEN
    NEW.completed_at := COALESCE(NEW.completed_at, NOW());
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_booking_transition
  BEFORE UPDATE ON public.workset_bookings
  FOR EACH ROW EXECUTE FUNCTION public.validate_booking_transition();

CREATE OR REPLACE FUNCTION public.log_booking_status_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.workset_booking_status_history (booking_id, from_status, to_status, changed_by)
    VALUES (NEW.id, CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE OLD.status END, NEW.status, auth.uid());
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_log_booking_status_history
  AFTER INSERT OR UPDATE ON public.workset_bookings
  FOR EACH ROW EXECUTE FUNCTION public.log_booking_status_history();

-- 2. Prevent conflicting confirmed bookings for the same worker on overlapping dates
CREATE OR REPLACE FUNCTION public.prevent_double_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  conflict_count INTEGER;
  new_end DATE;
BEGIN
  IF NEW.status NOT IN ('confirmed', 'in_progress') THEN
    RETURN NEW;
  END IF;

  new_end := COALESCE(NEW.end_date, NEW.start_date);

  SELECT COUNT(*) INTO conflict_count
  FROM public.workset_bookings b
  WHERE b.id <> NEW.id
    AND b.worker_user_id = NEW.worker_user_id
    AND b.status IN ('confirmed', 'in_progress')
    AND daterange(b.start_date, COALESCE(b.end_date, b.start_date), '[]')
        && daterange(NEW.start_date, new_end, '[]');

  IF conflict_count > 0 THEN
    RAISE EXCEPTION 'Worker already has a confirmed booking overlapping % to %', NEW.start_date, new_end;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_double_booking
  BEFORE INSERT OR UPDATE ON public.workset_bookings
  FOR EACH ROW EXECUTE FUNCTION public.prevent_double_booking();

-- 3. PostGIS: Find nearby published workers (returns approximate coords only; never native state/caste/religion)
CREATE OR REPLACE FUNCTION public.find_nearby_workers(
  search_lat DOUBLE PRECISION DEFAULT NULL,
  search_lng DOUBLE PRECISION DEFAULT NULL,
  radius_km INTEGER DEFAULT 25,
  skill_query TEXT DEFAULT NULL,
  availability_filter TEXT DEFAULT NULL,
  verified_only BOOLEAN DEFAULT FALSE,
  max_daily_wage NUMERIC DEFAULT NULL,
  page_limit INTEGER DEFAULT 20,
  page_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  worker_id UUID,
  user_id UUID,
  full_name TEXT,
  avatar_url TEXT,
  headline TEXT,
  current_district TEXT,
  current_city TEXT,
  current_locality TEXT,
  approx_lat DOUBLE PRECISION,
  approx_lng DOUBLE PRECISION,
  distance_km DOUBLE PRECISION,
  availability_status TEXT,
  mobile_verified BOOLEAN,
  identity_verified BOOLEAN,
  skill_verified BOOLEAN,
  average_rating NUMERIC,
  total_reviews INTEGER,
  completed_jobs_count INTEGER,
  min_daily_wage NUMERIC
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    wp.id AS worker_id,
    wp.user_id,
    p.full_name,
    p.avatar_url,
    wp.headline,
    wp.current_district,
    wp.current_city,
    wp.current_locality,
    wp.approx_lat,
    wp.approx_lng,
    CASE
      WHEN search_lat IS NOT NULL AND search_lng IS NOT NULL AND wp.approx_geog IS NOT NULL
        THEN ROUND((ST_Distance(wp.approx_geog, ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography) / 1000.0)::NUMERIC, 1)::DOUBLE PRECISION
      ELSE NULL
    END AS distance_km,
    wp.availability_status,
    wp.mobile_verified,
    wp.identity_verified,
    wp.skill_verified,
    wp.average_rating,
    wp.total_reviews,
    wp.completed_jobs_count,
    (SELECT MIN(ws.expected_daily_wage) FROM public.workset_worker_skills ws WHERE ws.worker_id = wp.id) AS min_daily_wage
  FROM public.workset_worker_profiles wp
  JOIN public.workset_profiles p ON p.id = wp.user_id
  WHERE wp.is_published = TRUE
    AND p.account_status = 'active'
    AND (availability_filter IS NULL OR wp.availability_status = availability_filter)
    AND (NOT verified_only OR wp.identity_verified = TRUE OR wp.skill_verified = TRUE)
    AND (
      search_lat IS NULL OR search_lng IS NULL OR wp.approx_geog IS NULL
      OR ST_DWithin(
        wp.approx_geog,
        ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography,
        radius_km * 1000.0
      )
    )
    AND (
      skill_query IS NULL OR skill_query = ''
      OR wp.headline ILIKE '%' || skill_query || '%'
      OR EXISTS (
        SELECT 1 FROM public.workset_worker_skills ws
        WHERE ws.worker_id = wp.id AND ws.skill_name ILIKE '%' || skill_query || '%'
      )
    )
    AND (
      max_daily_wage IS NULL
      OR EXISTS (
        SELECT 1 FROM public.workset_worker_skills ws
        WHERE ws.worker_id = wp.id AND COALESCE(ws.expected_daily_wage, 0) <= max_daily_wage
      )
    )
  ORDER BY
    distance_km ASC NULLS LAST,
    wp.average_rating DESC,
    wp.completed_jobs_count DESC
  LIMIT page_limit
  OFFSET page_offset;
$$;

-- 4. PostGIS: Find nearby published jobs
CREATE OR REPLACE FUNCTION public.find_nearby_jobs(
  search_lat DOUBLE PRECISION DEFAULT NULL,
  search_lng DOUBLE PRECISION DEFAULT NULL,
  radius_km INTEGER DEFAULT 25,
  category_slug TEXT DEFAULT NULL,
  page_limit INTEGER DEFAULT 20,
  page_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  job_id UUID,
  title TEXT,
  employer_id UUID,
  category_id UUID,
  district TEXT,
  city TEXT,
  locality TEXT,
  approx_lat DOUBLE PRECISION,
  approx_lng DOUBLE PRECISION,
  distance_km DOUBLE PRECISION,
  wage_amount NUMERIC,
  compensation_type TEXT,
  workers_needed INTEGER,
  workers_hired INTEGER,
  start_date DATE,
  urgency TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    j.id AS job_id,
    j.title,
    j.employer_id,
    j.category_id,
    j.district,
    j.city,
    j.locality,
    j.approx_lat,
    j.approx_lng,
    CASE
      WHEN search_lat IS NOT NULL AND search_lng IS NOT NULL AND j.approx_geog IS NOT NULL
        THEN ROUND((ST_Distance(j.approx_geog, ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography) / 1000.0)::NUMERIC, 1)::DOUBLE PRECISION
      ELSE NULL
    END AS distance_km,
    j.wage_amount,
    j.compensation_type,
    j.workers_needed,
    j.workers_hired,
    j.start_date,
    j.urgency,
    j.created_at
  FROM public.workset_jobs j
  LEFT JOIN public.workset_categories c ON c.id = j.category_id
  WHERE j.status = 'published'
    AND j.workers_hired < j.workers_needed
    AND (category_slug IS NULL OR c.slug = category_slug)
    AND (
      search_lat IS NULL OR search_lng IS NULL OR j.approx_geog IS NULL
      OR ST_DWithin(
        j.approx_geog,
        ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography,
        radius_km * 1000.0
      )
    )
  ORDER BY distance_km ASC NULLS LAST, j.created_at DESC
  LIMIT page_limit
  OFFSET page_offset;
$$;

-- 5. Transactional acceptance of a hiring request -> creates confirmed booking with immutable snapshot
CREATE OR REPLACE FUNCTION public.accept_hiring_request(req_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  req RECORD;
  new_booking_id UUID;
  snapshot JSONB;
BEGIN
  SELECT * INTO req
  FROM public.workset_hiring_requests
  WHERE id = req_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Hiring request not found';
  END IF;

  IF req.worker_user_id <> auth.uid() AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized to accept this hiring request';
  END IF;

  IF req.status NOT IN ('pending', 'negotiating') THEN
    RAISE EXCEPTION 'Hiring request is no longer active (status: %)', req.status;
  END IF;

  snapshot := jsonb_build_object(
    'title', req.title,
    'description', req.description,
    'approx_location', req.approx_location,
    'offered_wage', req.offered_wage,
    'wage_unit', req.wage_unit,
    'working_hours', req.working_hours,
    'start_date', req.start_date,
    'end_date', req.end_date,
    'duration_text', req.duration_text,
    'food_provided', req.food_provided,
    'accommodation_provided', req.accommodation_provided,
    'transport_provided', req.transport_provided,
    'agreed_at', NOW()
  );

  INSERT INTO public.workset_bookings (
    hiring_request_id, job_id, project_id, customer_id, worker_user_id, worker_profile_id,
    status, agreed_snapshot, agreed_wage, wage_unit, start_date, end_date, working_hours, confirmed_at
  ) VALUES (
    req.id, req.job_id, req.project_id, req.customer_id, req.worker_user_id, req.worker_id,
    'confirmed', snapshot, req.offered_wage, req.wage_unit, req.start_date, req.end_date, req.working_hours, NOW()
  )
  RETURNING id INTO new_booking_id;

  UPDATE public.workset_hiring_requests
  SET status = 'accepted'
  WHERE id = req.id;

  INSERT INTO public.workset_payment_records (booking_id, payer_id, payee_id, agreed_amount, status)
  VALUES (new_booking_id, req.customer_id, req.worker_user_id, req.offered_wage, 'pending');

  INSERT INTO public.workset_notifications (user_id, type, title, body, action_url)
  VALUES (
    req.customer_id,
    'booking_confirmed',
    'Booking Confirmed',
    'Your hiring request "' || req.title || '" has been accepted and confirmed.',
    '/customer/bookings'
  );

  RETURN new_booking_id;
END;
$$;

-- 6. Transactional job application acceptance (prevents over-hiring)
CREATE OR REPLACE FUNCTION public.confirm_booking_from_application(app_id UUID, final_wage NUMERIC DEFAULT NULL)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  app RECORD;
  jb RECORD;
  new_booking_id UUID;
  agreed NUMERIC;
  snapshot JSONB;
BEGIN
  SELECT * INTO app FROM public.workset_job_applications WHERE id = app_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Application not found'; END IF;

  SELECT * INTO jb FROM public.workset_jobs WHERE id = app.job_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Job not found'; END IF;

  IF jb.employer_id <> auth.uid() AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF jb.workers_hired >= jb.workers_needed THEN
    RAISE EXCEPTION 'All positions for this job are already filled';
  END IF;

  agreed := COALESCE(final_wage, app.expected_wage, jb.wage_amount);

  snapshot := jsonb_build_object(
    'job_title', jb.title,
    'approx_location', jb.locality || ', ' || jb.city,
    'agreed_wage', agreed,
    'wage_unit', jb.compensation_type,
    'working_hours', jb.working_hours,
    'start_date', jb.start_date,
    'end_date', jb.end_date,
    'food_provided', jb.food_provided,
    'accommodation_provided', jb.accommodation_provided,
    'transport_provided', jb.transport_provided,
    'agreed_at', NOW()
  );

  INSERT INTO public.workset_bookings (
    job_id, project_id, customer_id, worker_user_id, worker_profile_id,
    status, agreed_snapshot, agreed_wage, wage_unit, start_date, end_date, working_hours, confirmed_at
  ) VALUES (
    jb.id, jb.project_id, jb.employer_id, app.applicant_user_id, app.worker_id,
    'confirmed', snapshot, agreed, jb.compensation_type, jb.start_date, jb.end_date, jb.working_hours, NOW()
  )
  RETURNING id INTO new_booking_id;

  UPDATE public.workset_job_applications SET status = 'accepted' WHERE id = app.id;
  UPDATE public.workset_jobs
  SET workers_hired = workers_hired + 1,
      status = CASE WHEN workers_hired + 1 >= workers_needed THEN 'filled' ELSE status END
  WHERE id = jb.id;

  INSERT INTO public.workset_payment_records (booking_id, payer_id, payee_id, agreed_amount, status)
  VALUES (new_booking_id, jb.employer_id, app.applicant_user_id, agreed, 'pending');

  INSERT INTO public.workset_notifications (user_id, type, title, body, action_url)
  VALUES (
    app.applicant_user_id,
    'application_accepted',
    'Application Accepted & Booking Confirmed',
    'You have been hired for "' || jb.title || '".',
    '/worker/bookings'
  );

  RETURN new_booking_id;
END;
$$;

-- 7. Recalculate review statistics automatically
CREATE OR REPLACE FUNCTION public.calculate_review_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  avg_val NUMERIC(3,2);
  cnt_val INTEGER;
BEGIN
  SELECT COALESCE(ROUND(AVG(overall_rating)::NUMERIC, 2), 0.00), COUNT(*)
  INTO avg_val, cnt_val
  FROM public.workset_reviews
  WHERE reviewee_id = NEW.reviewee_id AND moderation_status = 'published';

  UPDATE public.workset_worker_profiles
  SET average_rating = avg_val, total_reviews = cnt_val
  WHERE user_id = NEW.reviewee_id;

  UPDATE public.workset_customer_profiles
  SET average_rating = avg_val, total_reviews = cnt_val
  WHERE user_id = NEW.reviewee_id;

  UPDATE public.workset_contractor_profiles
  SET average_rating = avg_val, total_reviews = cnt_val
  WHERE user_id = NEW.reviewee_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_calculate_review_stats
  AFTER INSERT OR UPDATE ON public.workset_reviews
  FOR EACH ROW EXECUTE FUNCTION public.calculate_review_stats();

-- 8. Admin Dashboard Statistics (real database counts only)
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required';
  END IF;

  RETURN jsonb_build_object(
    'total_workers', (SELECT COUNT(*) FROM public.workset_worker_profiles),
    'available_workers', (SELECT COUNT(*) FROM public.workset_worker_profiles WHERE availability_status = 'available' AND is_published = TRUE),
    'total_customers', (SELECT COUNT(*) FROM public.workset_customer_profiles),
    'total_contractors', (SELECT COUNT(*) FROM public.workset_contractor_profiles),
    'active_jobs', (SELECT COUNT(*) FROM public.workset_jobs WHERE status = 'published'),
    'completed_bookings', (SELECT COUNT(*) FROM public.workset_bookings WHERE status = 'completed'),
    'pending_verifications', (SELECT COUNT(*) FROM public.workset_verification_requests WHERE status = 'pending'),
    'open_complaints', (SELECT COUNT(*) FROM public.workset_complaints WHERE status IN ('open', 'under_review')),
    'new_registrations_7d', (SELECT COUNT(*) FROM public.workset_profiles WHERE created_at >= NOW() - INTERVAL '7 days')
  );
END;
$$;
