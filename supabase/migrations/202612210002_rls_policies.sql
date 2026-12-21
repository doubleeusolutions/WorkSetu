-- ============================================================================
-- WorkSetu â€” Migration 0002: Security Helpers, Triggers & Row Level Security
-- ============================================================================

-- Security Helper Functions
CREATE OR REPLACE FUNCTION public.is_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workset_user_roles
    WHERE user_id = check_user_id
      AND role = 'admin'
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_role(check_role TEXT, check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workset_user_roles
    WHERE user_id = check_user_id
      AND role = check_role
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_conversation_participant(conv_id UUID, check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workset_conversation_participants
    WHERE conversation_id = conv_id
      AND user_id = check_user_id
  );
$$;

-- Automatically create profile & default customer role when auth.users signs up
-- NEVER auto-assign 'admin' here.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.workset_profiles (id, full_name, preferred_language, active_role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'en'),
    CASE
      WHEN (NEW.raw_user_meta_data->>'initial_role') IN ('worker', 'customer', 'contractor')
        THEN NEW.raw_user_meta_data->>'initial_role'
      ELSE 'customer'
    END
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.workset_private_contact_details (user_id, phone_e164)
  VALUES (NEW.id, NEW.phone)
  ON CONFLICT (user_id) DO UPDATE SET phone_e164 = COALESCE(EXCLUDED.phone_e164, public.workset_private_contact_details.phone_e164);

  INSERT INTO public.workset_notification_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Guard: prevent users from changing verification badges or admin flags on worker_profiles
CREATE OR REPLACE FUNCTION public.guard_worker_profile_security()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.mobile_verified := OLD.mobile_verified;
    NEW.identity_verified := OLD.identity_verified;
    NEW.skill_verified := OLD.skill_verified;
    NEW.average_rating := OLD.average_rating;
    NEW.total_reviews := OLD.total_reviews;
    NEW.completed_jobs_count := OLD.completed_jobs_count;
    NEW.is_featured := OLD.is_featured;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_worker_profile_security
  BEFORE UPDATE ON public.workset_worker_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_worker_profile_security();

-- Enable RLS on ALL 42 tables
ALTER TABLE public.workset_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_worker_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_contractor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_private_contact_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_worker_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_worker_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_worker_service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_worker_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_worker_portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_job_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_job_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_hiring_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_booking_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_favourites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_user_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workset_platform_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Policies
-- ============================================================================

-- profiles: public can see basic non-sensitive display fields for active users; users edit own
CREATE POLICY profiles_select_public ON public.workset_profiles
  FOR SELECT USING (account_status = 'active' OR id = auth.uid() OR public.is_admin());

CREATE POLICY profiles_update_own ON public.workset_profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (
    (id = auth.uid() AND active_role <> 'admin')
    OR public.is_admin()
  );

-- user_roles: user sees own roles; user can self-add worker/customer/contractor ONLY, NEVER admin
CREATE POLICY user_roles_select ON public.workset_user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY user_roles_insert_non_admin ON public.workset_user_roles
  FOR INSERT WITH CHECK (
    (user_id = auth.uid() AND role IN ('worker', 'customer', 'contractor') AND status = 'active')
    OR public.is_admin()
  );

CREATE POLICY user_roles_admin_manage ON public.workset_user_roles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- categories, skills, locations: public read, admin write
CREATE POLICY categories_public_read ON public.workset_categories FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY categories_admin_write ON public.workset_categories FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY skills_public_read ON public.workset_skills FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY skills_admin_write ON public.workset_skills FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY locations_public_read ON public.workset_locations FOR SELECT USING (TRUE);
CREATE POLICY locations_admin_write ON public.workset_locations FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- worker_profiles: published profiles are public; owners manage their own
CREATE POLICY worker_profiles_select ON public.workset_worker_profiles
  FOR SELECT USING (is_published = TRUE OR user_id = auth.uid() OR public.is_admin());

CREATE POLICY worker_profiles_insert_own ON public.workset_worker_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid() AND mobile_verified = FALSE AND identity_verified = FALSE AND skill_verified = FALSE);

CREATE POLICY worker_profiles_update_own ON public.workset_worker_profiles
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- customer_profiles & contractor_profiles
CREATE POLICY customer_profiles_select ON public.workset_customer_profiles
  FOR SELECT USING (TRUE);
CREATE POLICY customer_profiles_write_own ON public.workset_customer_profiles
  FOR ALL USING (user_id = auth.uid() OR public.is_admin()) WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY contractor_profiles_select ON public.workset_contractor_profiles
  FOR SELECT USING (TRUE);
CREATE POLICY contractor_profiles_write_own ON public.workset_contractor_profiles
  FOR ALL USING (user_id = auth.uid() OR public.is_admin()) WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- private_contact_details: STRICTLY protected (owner, admin, or confirmed booking counterparty when permitted)
CREATE POLICY private_contact_owner_admin ON public.workset_private_contact_details
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY private_contact_confirmed_booking ON public.workset_private_contact_details
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.workset_bookings b
      WHERE b.status IN ('confirmed', 'in_progress', 'completion_requested')
        AND (
          (b.customer_id = auth.uid() AND b.worker_user_id = public.workset_private_contact_details.user_id AND (public.workset_private_contact_details.allow_call_after_confirm OR public.workset_private_contact_details.allow_whatsapp_after_confirm))
          OR (b.worker_user_id = auth.uid() AND b.customer_id = public.workset_private_contact_details.user_id)
        )
    )
  );

-- worker sub-tables (skills, languages, service areas, availability, portfolio)
CREATE POLICY worker_skills_select ON public.workset_worker_skills FOR SELECT USING (TRUE);
CREATE POLICY worker_skills_own ON public.workset_worker_skills
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.workset_worker_profiles wp WHERE wp.id = worker_id AND wp.user_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY worker_languages_select ON public.workset_worker_languages FOR SELECT USING (TRUE);
CREATE POLICY worker_languages_own ON public.workset_worker_languages
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.workset_worker_profiles wp WHERE wp.id = worker_id AND wp.user_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY worker_service_areas_select ON public.workset_worker_service_areas FOR SELECT USING (TRUE);
CREATE POLICY worker_service_areas_own ON public.workset_worker_service_areas
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.workset_worker_profiles wp WHERE wp.id = worker_id AND wp.user_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY worker_availability_select ON public.workset_worker_availability FOR SELECT USING (TRUE);
CREATE POLICY worker_availability_own ON public.workset_worker_availability
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.workset_worker_profiles wp WHERE wp.id = worker_id AND wp.user_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY worker_portfolio_select ON public.workset_worker_portfolio FOR SELECT USING (TRUE);
CREATE POLICY worker_portfolio_own ON public.workset_worker_portfolio
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.workset_worker_profiles wp WHERE wp.id = worker_id AND wp.user_id = auth.uid())
    OR public.is_admin()
  );

-- verification_requests & documents: owner + admin ONLY (customers never see IDs!)
CREATE POLICY verification_requests_own_admin ON public.workset_verification_requests
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY verification_requests_insert_own ON public.workset_verification_requests
  FOR INSERT WITH CHECK (user_id = auth.uid() AND status = 'pending' AND reviewed_by IS NULL);

CREATE POLICY verification_requests_admin_update ON public.workset_verification_requests
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY verification_documents_own_admin ON public.workset_verification_documents
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY verification_documents_insert_own ON public.workset_verification_documents
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- projects: contractor owner + admin
CREATE POLICY projects_own_admin ON public.workset_projects
  FOR ALL USING (contractor_id = auth.uid() OR public.is_admin())
  WITH CHECK (contractor_id = auth.uid() OR public.is_admin());

-- jobs: published jobs readable publicly (exact_address_private filtered via RPC/column discipline); employer edits own
CREATE POLICY jobs_select ON public.workset_jobs
  FOR SELECT USING (status = 'published' OR employer_id = auth.uid() OR public.is_admin());

CREATE POLICY jobs_write_own ON public.workset_jobs
  FOR ALL USING (employer_id = auth.uid() OR public.is_admin())
  WITH CHECK (employer_id = auth.uid() OR public.is_admin());

CREATE POLICY job_skills_select ON public.workset_job_skills FOR SELECT USING (TRUE);
CREATE POLICY job_skills_write ON public.workset_job_skills
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.workset_jobs j WHERE j.id = job_id AND j.employer_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY job_images_select ON public.workset_job_images FOR SELECT USING (TRUE);
CREATE POLICY job_images_write ON public.workset_job_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.workset_jobs j WHERE j.id = job_id AND j.employer_id = auth.uid())
    OR public.is_admin()
  );

-- job_applications: applicant worker & job employer & admin
CREATE POLICY job_applications_select ON public.workset_job_applications
  FOR SELECT USING (
    applicant_user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.workset_jobs j WHERE j.id = job_id AND j.employer_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY job_applications_insert ON public.workset_job_applications
  FOR INSERT WITH CHECK (applicant_user_id = auth.uid() AND status = 'applied');

CREATE POLICY job_applications_update ON public.workset_job_applications
  FOR UPDATE USING (
    applicant_user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.workset_jobs j WHERE j.id = job_id AND j.employer_id = auth.uid())
    OR public.is_admin()
  );

-- hiring_requests: customer & worker involved & admin
CREATE POLICY hiring_requests_select ON public.workset_hiring_requests
  FOR SELECT USING (customer_id = auth.uid() OR worker_user_id = auth.uid() OR public.is_admin());

CREATE POLICY hiring_requests_insert ON public.workset_hiring_requests
  FOR INSERT WITH CHECK (customer_id = auth.uid() AND status = 'pending');

CREATE POLICY hiring_requests_update ON public.workset_hiring_requests
  FOR UPDATE USING (customer_id = auth.uid() OR worker_user_id = auth.uid() OR public.is_admin());

-- bookings, booking_offers, booking_status_history
CREATE POLICY bookings_select ON public.workset_bookings
  FOR SELECT USING (customer_id = auth.uid() OR worker_user_id = auth.uid() OR public.is_admin());

CREATE POLICY bookings_insert ON public.workset_bookings
  FOR INSERT WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY bookings_update ON public.workset_bookings
  FOR UPDATE USING (customer_id = auth.uid() OR worker_user_id = auth.uid() OR public.is_admin());

CREATE POLICY booking_offers_rw ON public.workset_booking_offers
  FOR ALL USING (
    sender_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.workset_hiring_requests hr WHERE hr.id = hiring_request_id AND (hr.customer_id = auth.uid() OR hr.worker_user_id = auth.uid()))
    OR EXISTS (SELECT 1 FROM public.workset_bookings b WHERE b.id = booking_id AND (b.customer_id = auth.uid() OR b.worker_user_id = auth.uid()))
    OR public.is_admin()
  );

CREATE POLICY booking_history_select ON public.workset_booking_status_history
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.workset_bookings b WHERE b.id = booking_id AND (b.customer_id = auth.uid() OR b.worker_user_id = auth.uid()))
    OR public.is_admin()
  );

-- attendance_records: contractor writes, worker can view & acknowledge their own
CREATE POLICY attendance_select ON public.workset_attendance_records
  FOR SELECT USING (contractor_id = auth.uid() OR worker_user_id = auth.uid() OR public.is_admin());

CREATE POLICY attendance_insert ON public.workset_attendance_records
  FOR INSERT WITH CHECK (contractor_id = auth.uid() OR public.is_admin());

CREATE POLICY attendance_update ON public.workset_attendance_records
  FOR UPDATE USING (contractor_id = auth.uid() OR worker_user_id = auth.uid() OR public.is_admin());

-- payment_records: payer, payee, admin
CREATE POLICY payment_records_select ON public.workset_payment_records
  FOR SELECT USING (payer_id = auth.uid() OR payee_id = auth.uid() OR public.is_admin());

CREATE POLICY payment_records_insert ON public.workset_payment_records
  FOR INSERT WITH CHECK (payer_id = auth.uid() OR payee_id = auth.uid() OR public.is_admin());

CREATE POLICY payment_records_update ON public.workset_payment_records
  FOR UPDATE USING (payer_id = auth.uid() OR payee_id = auth.uid() OR public.is_admin());

-- reviews: published reviews readable publicly; creation requires completed booking and reviewer participation
CREATE POLICY reviews_select ON public.workset_reviews
  FOR SELECT USING (moderation_status = 'published' OR reviewer_id = auth.uid() OR reviewee_id = auth.uid() OR public.is_admin());

CREATE POLICY reviews_insert_completed_booking ON public.workset_reviews
  FOR INSERT WITH CHECK (
    reviewer_id = auth.uid()
    AND reviewer_id <> reviewee_id
    AND EXISTS (
      SELECT 1 FROM public.workset_bookings b
      WHERE b.id = booking_id
        AND b.status = 'completed'
        AND ((b.customer_id = auth.uid() AND b.worker_user_id = reviewee_id)
          OR (b.worker_user_id = auth.uid() AND b.customer_id = reviewee_id))
    )
  );

CREATE POLICY reviews_admin_update ON public.workset_reviews
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- favourites, saved_jobs, notifications, notification_preferences, user_blocks
CREATE POLICY favourites_own ON public.workset_favourites FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY saved_jobs_own ON public.workset_saved_jobs FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY notifications_own ON public.workset_notifications
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY notifications_update_own ON public.workset_notifications
  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY notifications_admin_insert ON public.workset_notifications
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY notification_prefs_own ON public.workset_notification_preferences
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY user_blocks_own ON public.workset_user_blocks
  FOR ALL USING (blocker_id = auth.uid() OR public.is_admin())
  WITH CHECK (blocker_id = auth.uid());

-- conversations, participants, messages, attachments: ONLY participants
CREATE POLICY conversations_participant ON public.workset_conversations
  FOR SELECT USING (public.is_conversation_participant(id) OR created_by = auth.uid() OR public.is_admin());

CREATE POLICY conversations_insert ON public.workset_conversations
  FOR INSERT WITH CHECK (created_by = auth.uid());

CREATE POLICY conversation_participants_select ON public.workset_conversation_participants
  FOR SELECT USING (public.is_conversation_participant(conversation_id) OR public.is_admin());

CREATE POLICY conversation_participants_insert ON public.workset_conversation_participants
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.workset_conversations c WHERE c.id = conversation_id AND c.created_by = auth.uid())
  );

CREATE POLICY messages_participant_select ON public.workset_messages
  FOR SELECT USING (public.is_conversation_participant(conversation_id) OR public.is_admin());

CREATE POLICY messages_participant_insert ON public.workset_messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid()
    AND public.is_conversation_participant(conversation_id)
  );

CREATE POLICY message_attachments_select ON public.workset_message_attachments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.workset_messages m
      WHERE m.id = message_id AND public.is_conversation_participant(m.conversation_id)
    )
    OR public.is_admin()
  );

-- complaints
CREATE POLICY complaints_select ON public.workset_complaints
  FOR SELECT USING (reporter_id = auth.uid() OR public.is_admin());
CREATE POLICY complaints_insert ON public.workset_complaints
  FOR INSERT WITH CHECK (reporter_id = auth.uid() AND status = 'open');
CREATE POLICY complaints_admin_update ON public.workset_complaints
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- subscriptions, advertisements, audit logs, settings
CREATE POLICY subscriptions_own_admin ON public.workset_subscriptions
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY advertisements_public_active ON public.workset_advertisements
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY advertisements_admin_write ON public.workset_advertisements
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY audit_logs_admin_only ON public.workset_admin_audit_logs
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY platform_settings_read ON public.workset_platform_settings
  FOR SELECT USING (TRUE);
CREATE POLICY platform_settings_admin_write ON public.workset_platform_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
