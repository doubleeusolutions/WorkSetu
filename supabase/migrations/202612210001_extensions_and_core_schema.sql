-- ============================================================================
-- WorkSetu â€” Migration 0001: Extensions & Core Database Schema (42 Tables)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

-- Generic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. profiles (connected to Supabase auth.users)
CREATE TABLE public.workset_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ml', 'hi', 'bn', 'or', 'ta')),
  active_role TEXT NOT NULL DEFAULT 'customer' CHECK (active_role IN ('worker', 'customer', 'contractor', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'deleted')),
  age_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  consent_given_at TIMESTAMPTZ,
  privacy_retention_consent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. user_roles (supports multiple approved roles per user; admin granted backend-only)
CREATE TABLE public.workset_user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('worker', 'customer', 'contractor', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended')),
  granted_by UUID REFERENCES public.workset_profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- 3. categories
CREATE TABLE public.workset_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'Hammer',
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. skills
CREATE TABLE public.workset_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.workset_categories(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. worker_profiles (public-safe worker info; approximate coords only)
CREATE TABLE public.workset_worker_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  headline TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  primary_category_id UUID REFERENCES public.workset_categories(id),
  availability_status TEXT NOT NULL DEFAULT 'available' CHECK (availability_status IN ('available', 'busy', 'unavailable')),
  available_from DATE,
  current_state TEXT NOT NULL DEFAULT 'Kerala',
  current_district TEXT NOT NULL DEFAULT '',
  current_city TEXT NOT NULL DEFAULT '',
  current_locality TEXT NOT NULL DEFAULT '',
  pincode TEXT,
  approx_lat DOUBLE PRECISION,
  approx_lng DOUBLE PRECISION,
  approx_geog GEOGRAPHY(Point, 4326),
  willing_distance_km INTEGER NOT NULL DEFAULT 15 CHECK (willing_distance_km BETWEEN 1 AND 250),
  willing_to_relocate BOOLEAN NOT NULL DEFAULT FALSE,
  employment_types TEXT[] NOT NULL DEFAULT ARRAY['daily'],
  available_days TEXT[] NOT NULL DEFAULT ARRAY['mon','tue','wed','thu','fri','sat'],
  preferred_hours TEXT DEFAULT '08:00 - 17:00',
  accommodation_required BOOLEAN NOT NULL DEFAULT FALSE,
  food_required BOOLEAN NOT NULL DEFAULT FALSE,
  transport_required BOOLEAN NOT NULL DEFAULT FALSE,
  is_team BOOLEAN NOT NULL DEFAULT FALSE,
  team_size INTEGER NOT NULL DEFAULT 1 CHECK (team_size >= 1),
  mobile_verified BOOLEAN NOT NULL DEFAULT FALSE,
  identity_verified BOOLEAN NOT NULL DEFAULT FALSE,
  skill_verified BOOLEAN NOT NULL DEFAULT FALSE,
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  total_reviews INTEGER NOT NULL DEFAULT 0,
  completed_jobs_count INTEGER NOT NULL DEFAULT 0,
  profile_views_count INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. customer_profiles
CREATE TABLE public.workset_customer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT '',
  customer_type TEXT NOT NULL DEFAULT 'homeowner' CHECK (customer_type IN ('homeowner', 'business', 'household', 'other')),
  current_state TEXT NOT NULL DEFAULT 'Kerala',
  current_district TEXT NOT NULL DEFAULT '',
  current_city TEXT NOT NULL DEFAULT '',
  current_locality TEXT NOT NULL DEFAULT '',
  pincode TEXT,
  approx_lat DOUBLE PRECISION,
  approx_lng DOUBLE PRECISION,
  approx_geog GEOGRAPHY(Point, 4326),
  mobile_verified BOOLEAN NOT NULL DEFAULT FALSE,
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  total_reviews INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. contractor_profiles
CREATE TABLE public.workset_contractor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL DEFAULT '',
  company_logo_url TEXT,
  business_type TEXT NOT NULL DEFAULT 'construction' CHECK (business_type IN ('construction', 'interior', 'electrical', 'infrastructure', 'manufacturing', 'facility', 'other')),
  registration_ref TEXT,
  description TEXT NOT NULL DEFAULT '',
  current_state TEXT NOT NULL DEFAULT 'Kerala',
  current_district TEXT NOT NULL DEFAULT '',
  current_city TEXT NOT NULL DEFAULT '',
  current_locality TEXT NOT NULL DEFAULT '',
  pincode TEXT,
  approx_lat DOUBLE PRECISION,
  approx_lng DOUBLE PRECISION,
  approx_geog GEOGRAPHY(Point, 4326),
  business_verified BOOLEAN NOT NULL DEFAULT FALSE,
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  total_reviews INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. private_contact_details (never publicly exposed; RLS owner/admin/confirmed-booking-consent only)
CREATE TABLE public.workset_private_contact_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  phone_e164 TEXT,
  whatsapp_e164 TEXT,
  native_state_private TEXT,
  exact_address_private TEXT,
  exact_lat DOUBLE PRECISION,
  exact_lng DOUBLE PRECISION,
  exact_geog GEOGRAPHY(Point, 4326),
  allow_call_after_confirm BOOLEAN NOT NULL DEFAULT TRUE,
  allow_whatsapp_after_confirm BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. worker_skills
CREATE TABLE public.workset_worker_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  skill_id UUID REFERENCES public.workset_skills(id) ON DELETE SET NULL,
  skill_name TEXT NOT NULL,
  experience_years NUMERIC(4,1) NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  skill_level TEXT NOT NULL DEFAULT 'intermediate' CHECK (skill_level IN ('beginner', 'intermediate', 'experienced', 'expert')),
  expected_hourly_wage NUMERIC(10,2) CHECK (expected_hourly_wage >= 0),
  expected_daily_wage NUMERIC(10,2) CHECK (expected_daily_wage >= 0),
  negotiable BOOLEAN NOT NULL DEFAULT TRUE,
  own_tools BOOLEAN NOT NULL DEFAULT FALSE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (worker_id, skill_name)
);

-- 10. worker_languages
CREATE TABLE public.workset_worker_languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('en', 'ml', 'hi', 'bn', 'or', 'ta', 'other')),
  language_name TEXT NOT NULL,
  proficiency TEXT NOT NULL DEFAULT 'conversational' CHECK (proficiency IN ('basic', 'conversational', 'fluent')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (worker_id, language_code, language_name)
);

-- 11. worker_service_areas
CREATE TABLE public.workset_worker_service_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  city TEXT NOT NULL,
  locality TEXT,
  pincode TEXT,
  radius_km INTEGER NOT NULL DEFAULT 15 CHECK (radius_km BETWEEN 1 AND 250),
  approx_geog GEOGRAPHY(Point, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. worker_availability
CREATE TABLE public.workset_worker_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  available_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'busy', 'unavailable')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (worker_id, available_date)
);

-- 13. worker_portfolio
CREATE TABLE public.workset_worker_portfolio (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  skill_id UUID REFERENCES public.workset_skills(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. verification_requests
CREATE TABLE public.workset_verification_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  verification_type TEXT NOT NULL CHECK (verification_type IN ('identity', 'skill', 'business')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  consent_recorded BOOLEAN NOT NULL DEFAULT FALSE CHECK (consent_recorded = TRUE),
  reviewed_by UUID REFERENCES public.workset_profiles(id),
  rejection_reason TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. verification_documents (private bucket only; never exposed to customers)
CREATE TABLE public.workset_verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  verification_request_id UUID NOT NULL REFERENCES public.workset_verification_requests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('id_card', 'skill_certificate', 'experience_certificate', 'business_license', 'other')),
  storage_bucket TEXT NOT NULL DEFAULT 'verification-documents',
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. projects (for contractors)
CREATE TABLE public.workset_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contractor_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'Kerala',
  district TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  locality TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('planning', 'active', 'paused', 'completed', 'cancelled')),
  start_date DATE,
  end_date DATE,
  budget_estimate NUMERIC(12,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. jobs
CREATE TABLE public.workset_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.workset_projects(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category_id UUID REFERENCES public.workset_categories(id),
  description TEXT NOT NULL,
  workers_needed INTEGER NOT NULL DEFAULT 1 CHECK (workers_needed >= 1),
  workers_hired INTEGER NOT NULL DEFAULT 0 CHECK (workers_hired >= 0),
  min_experience_years NUMERIC(4,1) NOT NULL DEFAULT 0 CHECK (min_experience_years >= 0),
  state TEXT NOT NULL DEFAULT 'Kerala',
  district TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  locality TEXT NOT NULL DEFAULT '',
  pincode TEXT,
  approx_lat DOUBLE PRECISION,
  approx_lng DOUBLE PRECISION,
  approx_geog GEOGRAPHY(Point, 4326),
  exact_address_private TEXT,
  exact_geog GEOGRAPHY(Point, 4326),
  start_date DATE NOT NULL,
  end_date DATE,
  expected_duration_text TEXT NOT NULL DEFAULT '1 day',
  working_hours TEXT NOT NULL DEFAULT '08:00 - 17:00',
  break_details TEXT DEFAULT '1 hour lunch break',
  urgency TEXT NOT NULL DEFAULT 'normal' CHECK (urgency IN ('immediate', 'within_week', 'normal', 'flexible')),
  compensation_type TEXT NOT NULL DEFAULT 'daily' CHECK (compensation_type IN ('hourly', 'daily', 'monthly', 'fixed')),
  wage_amount NUMERIC(10,2) NOT NULL CHECK (wage_amount > 0),
  wage_max_amount NUMERIC(10,2),
  negotiable BOOLEAN NOT NULL DEFAULT TRUE,
  payment_schedule TEXT NOT NULL DEFAULT 'daily' CHECK (payment_schedule IN ('daily', 'weekly', 'milestone', 'completion', 'monthly')),
  overtime_details TEXT,
  food_provided BOOLEAN NOT NULL DEFAULT FALSE,
  accommodation_provided BOOLEAN NOT NULL DEFAULT FALSE,
  transport_provided BOOLEAN NOT NULL DEFAULT FALSE,
  tools_provided BOOLEAN NOT NULL DEFAULT FALSE,
  safety_equipment_provided BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'paused', 'closed', 'filled', 'removed')),
  is_promoted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. job_skills
CREATE TABLE public.workset_job_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.workset_jobs(id) ON DELETE CASCADE,
  skill_id UUID REFERENCES public.workset_skills(id) ON DELETE SET NULL,
  skill_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (job_id, skill_name)
);

-- 19. job_images
CREATE TABLE public.workset_job_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.workset_jobs(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. job_applications
CREATE TABLE public.workset_job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.workset_jobs(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  applicant_user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  expected_wage NUMERIC(10,2) CHECK (expected_wage >= 0),
  introduction TEXT,
  status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'negotiating', 'accepted', 'rejected', 'withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (job_id, worker_id)
);

-- 21. hiring_requests
CREATE TABLE public.workset_hiring_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  worker_user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  job_id UUID REFERENCES public.workset_jobs(id) ON DELETE SET NULL,
  project_id UUID REFERENCES public.workset_projects(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  approx_location TEXT NOT NULL,
  offered_wage NUMERIC(10,2) NOT NULL CHECK (offered_wage > 0),
  wage_unit TEXT NOT NULL DEFAULT 'daily' CHECK (wage_unit IN ('hourly', 'daily', 'monthly', 'fixed')),
  working_hours TEXT NOT NULL DEFAULT '08:00 - 17:00',
  start_date DATE NOT NULL,
  end_date DATE,
  duration_text TEXT NOT NULL DEFAULT '1 day',
  workers_count INTEGER NOT NULL DEFAULT 1 CHECK (workers_count >= 1),
  food_provided BOOLEAN NOT NULL DEFAULT FALSE,
  accommodation_provided BOOLEAN NOT NULL DEFAULT FALSE,
  transport_provided BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'negotiating', 'accepted', 'declined', 'cancelled', 'expired')),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. bookings (stores immutable agreed snapshot on confirmation)
CREATE TABLE public.workset_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE DEFAULT ('WS-' || UPPER(SUBSTRING(gen_random_uuid()::TEXT FROM 1 FOR 8))),
  hiring_request_id UUID REFERENCES public.workset_hiring_requests(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.workset_jobs(id) ON DELETE SET NULL,
  project_id UUID REFERENCES public.workset_projects(id) ON DELETE SET NULL,
  customer_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE RESTRICT,
  worker_user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE RESTRICT,
  worker_profile_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'negotiating', 'confirmed', 'in_progress',
    'completion_requested', 'completed', 'cancelled', 'disputed'
  )),
  agreed_snapshot JSONB NOT NULL DEFAULT '{}'::JSONB,
  agreed_wage NUMERIC(10,2) NOT NULL CHECK (agreed_wage >= 0),
  wage_unit TEXT NOT NULL DEFAULT 'daily' CHECK (wage_unit IN ('hourly', 'daily', 'monthly', 'fixed')),
  start_date DATE NOT NULL,
  end_date DATE,
  working_hours TEXT NOT NULL DEFAULT '08:00 - 17:00',
  cancellation_reason TEXT,
  cancelled_by UUID REFERENCES public.workset_profiles(id),
  dispute_reason TEXT,
  confirmed_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completion_requested_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. booking_offers (negotiation trail)
CREATE TABLE public.workset_booking_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hiring_request_id UUID REFERENCES public.workset_hiring_requests(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.workset_bookings(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  proposed_wage NUMERIC(10,2) NOT NULL CHECK (proposed_wage > 0),
  wage_unit TEXT NOT NULL DEFAULT 'daily' CHECK (wage_unit IN ('hourly', 'daily', 'monthly', 'fixed')),
  proposed_hours TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'accepted', 'rejected', 'superseded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. booking_status_history
CREATE TABLE public.workset_booking_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.workset_bookings(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by UUID REFERENCES public.workset_profiles(id),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 25. attendance_records (contractor workforce attendance with worker visibility)
CREATE TABLE public.workset_attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.workset_bookings(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.workset_projects(id) ON DELETE SET NULL,
  contractor_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  worker_user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  work_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'half_day', 'absent', 'leave')),
  hours_worked NUMERIC(4,2) NOT NULL DEFAULT 8.00 CHECK (hours_worked >= 0 AND hours_worked <= 24),
  worker_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (booking_id, work_date)
);

-- 26. payment_records (two-party acknowledgment; never auto-confirmed by single claim)
CREATE TABLE public.workset_payment_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.workset_bookings(id) ON DELETE CASCADE,
  payer_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE RESTRICT,
  payee_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE RESTRICT,
  agreed_amount NUMERIC(12,2) NOT NULL CHECK (agreed_amount >= 0),
  amount_paid NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  payment_method TEXT NOT NULL DEFAULT 'upi' CHECK (payment_method IN ('cash', 'upi', 'bank_transfer', 'gateway_pending')),
  reference_note TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partially_paid', 'payment_reported', 'payment_confirmed', 'disputed')),
  payer_acknowledged_at TIMESTAMPTZ,
  payee_acknowledged_at TIMESTAMPTZ,
  payment_date DATE,
  gateway_provider TEXT,
  gateway_order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 27. reviews (one review per reviewer per completed booking; no self-reviews)
CREATE TABLE public.workset_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.workset_bookings(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  reviewer_role TEXT NOT NULL CHECK (reviewer_role IN ('customer', 'contractor', 'worker')),
  overall_rating NUMERIC(2,1) NOT NULL CHECK (overall_rating >= 1.0 AND overall_rating <= 5.0),
  criteria_scores JSONB NOT NULL DEFAULT '{}'::JSONB,
  comment TEXT,
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  moderation_status TEXT NOT NULL DEFAULT 'published' CHECK (moderation_status IN ('published', 'under_review', 'hidden')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (booking_id, reviewer_id),
  CHECK (reviewer_id <> reviewee_id)
);

-- 28. favourites (saved workers & contractor groups)
CREATE TABLE public.workset_favourites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.workset_worker_profiles(id) ON DELETE CASCADE,
  group_name TEXT NOT NULL DEFAULT 'Saved Workers',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, worker_id)
);

-- 29. saved_jobs
CREATE TABLE public.workset_saved_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.workset_jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, job_id)
);

-- 30. conversations
CREATE TABLE public.workset_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.workset_bookings(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.workset_jobs(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 31. conversation_participants
CREATE TABLE public.workset_conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.workset_conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  unread_count INTEGER NOT NULL DEFAULT 0 CHECK (unread_count >= 0),
  last_read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (conversation_id, user_id)
);

-- 32. messages
CREATE TABLE public.workset_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.workset_conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'voice', 'system')),
  body TEXT NOT NULL DEFAULT '',
  quick_template_key TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 33. message_attachments
CREATE TABLE public.workset_message_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.workset_messages(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 34. notifications
CREATE TABLE public.workset_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'hiring_request', 'matching_job', 'application_received', 'application_shortlisted',
    'application_accepted', 'application_rejected', 'booking_confirmed', 'work_reminder',
    'new_message', 'work_completed', 'review_received', 'verification_update', 'complaint_update', 'system'
  )),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 35. notification_preferences
CREATE TABLE public.workset_notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  push_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  sms_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  job_alerts_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  booking_alerts_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  message_alerts_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 36. complaints
CREATE TABLE public.workset_complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  target_user_id UUID REFERENCES public.workset_profiles(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.workset_bookings(id) ON DELETE SET NULL,
  review_id UUID REFERENCES public.workset_reviews(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.workset_jobs(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('safety', 'payment_dispute', 'harassment', 'fake_listing', 'review_dispute', 'other')),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  resolved_by UUID REFERENCES public.workset_profiles(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 37. user_blocks
CREATE TABLE public.workset_user_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

-- 38. subscriptions (disabled by default until monetization configured)
CREATE TABLE public.workset_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'inactive' CHECK (status IN ('inactive', 'active', 'cancelled', 'expired')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 39. advertisements (disabled by default until configured)
CREATE TABLE public.workset_advertisements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sponsor_name TEXT NOT NULL,
  title TEXT NOT NULL,
  image_url TEXT,
  target_url TEXT,
  placement TEXT NOT NULL DEFAULT 'sidebar',
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 40. locations
CREATE TABLE public.workset_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  city TEXT NOT NULL,
  locality TEXT NOT NULL DEFAULT '',
  pincode TEXT,
  approx_lat DOUBLE PRECISION NOT NULL,
  approx_lng DOUBLE PRECISION NOT NULL,
  approx_geog GEOGRAPHY(Point, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (state, district, city, locality)
);

-- 41. admin_audit_logs
CREATE TABLE public.workset_admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.workset_profiles(id) ON DELETE RESTRICT,
  action TEXT NOT NULL,
  target_table TEXT NOT NULL,
  target_id UUID,
  details JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 42. platform_settings
CREATE TABLE public.workset_platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES public.workset_profiles(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Indexes (including PostGIS spatial indexes)
-- ============================================================================
CREATE INDEX idx_worker_profiles_approx_geog ON public.workset_worker_profiles USING GIST (approx_geog);
CREATE INDEX idx_worker_profiles_availability ON public.workset_worker_profiles (availability_status, is_published);
CREATE INDEX idx_worker_profiles_district ON public.workset_worker_profiles (current_district, current_city);
CREATE INDEX idx_worker_skills_worker ON public.workset_worker_skills (worker_id);
CREATE INDEX idx_worker_skills_skill_name ON public.workset_worker_skills (skill_name);
CREATE INDEX idx_jobs_approx_geog ON public.workset_jobs USING GIST (approx_geog);
CREATE INDEX idx_jobs_status_date ON public.workset_jobs (status, start_date DESC);
CREATE INDEX idx_jobs_category ON public.workset_jobs (category_id);
CREATE INDEX idx_jobs_employer ON public.workset_jobs (employer_id);
CREATE INDEX idx_job_applications_job ON public.workset_job_applications (job_id, status);
CREATE INDEX idx_job_applications_worker ON public.workset_job_applications (worker_id, status);
CREATE INDEX idx_hiring_requests_worker ON public.workset_hiring_requests (worker_user_id, status);
CREATE INDEX idx_hiring_requests_customer ON public.workset_hiring_requests (customer_id, status);
CREATE INDEX idx_bookings_worker_dates ON public.workset_bookings (worker_user_id, status, start_date);
CREATE INDEX idx_bookings_customer ON public.workset_bookings (customer_id, status);
CREATE INDEX idx_messages_conversation ON public.workset_messages (conversation_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON public.workset_notifications (user_id, is_read, created_at DESC);
CREATE INDEX idx_locations_geog ON public.workset_locations USING GIST (approx_geog);
CREATE INDEX idx_locations_search ON public.workset_locations (district, city, pincode);

-- Attach updated_at triggers
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'workset_profiles', 'workset_user_roles', 'workset_categories', 'workset_skills', 'workset_worker_profiles',
    'workset_customer_profiles', 'workset_contractor_profiles', 'workset_private_contact_details',
    'workset_worker_skills', 'workset_worker_availability', 'workset_verification_requests',
    'workset_projects', 'workset_jobs', 'workset_job_applications', 'workset_hiring_requests', 'workset_bookings',
    'workset_attendance_records', 'workset_payment_records', 'workset_reviews', 'workset_conversations',
    'workset_complaints', 'workset_subscriptions'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;
