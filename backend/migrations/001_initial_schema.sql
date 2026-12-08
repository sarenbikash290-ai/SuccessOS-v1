-- SuccessOS initial database schema
-- Covers coaches, students, LMS screenshot imports, attendance, academics,
-- engagement, communications, support cases, career tracking, AI insights,
-- interventions, activity logs, and coach settings.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared trigger function to maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Coaches
CREATE TABLE IF NOT EXISTS public.coaches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'coach' CHECK (role IN ('coach', 'admin')),
  avatar_initials TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Students
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  initials TEXT NOT NULL,
  program TEXT NOT NULL,
  enrollment_status TEXT NOT NULL DEFAULT 'active' CHECK (enrollment_status IN ('active', 'paused', 'graduated', 'withdrawn')),
  attendance_pct NUMERIC(5, 2) CHECK (attendance_pct IS NULL OR (attendance_pct >= 0 AND attendance_pct <= 100)),
  academic_pct NUMERIC(5, 2) CHECK (academic_pct IS NULL OR (academic_pct >= 0 AND academic_pct <= 100)),
  engagement_level TEXT CHECK (engagement_level IS NULL OR engagement_level IN ('High', 'Medium', 'Low')),
  status TEXT NOT NULL DEFAULT 'On track' CHECK (status IN ('Critical', 'Needs attention', 'On track', 'Improving')),
  focus_area TEXT,
  avatar_color TEXT,
  assigned_coach_id UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  last_interaction_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Import batches (LMS screenshot uploads & extraction pipeline)
CREATE TABLE IF NOT EXISTS public.import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
  uploaded_by UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  file_name TEXT NOT NULL,
  file_size_bytes INTEGER CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
  storage_path TEXT,
  category TEXT NOT NULL CHECK (category IN ('SPI', 'Home', 'Curriculum', 'GRIT', 'Live Classes', 'Question Bank', 'Other Courses')),
  pipeline_status TEXT NOT NULL DEFAULT 'uploaded' CHECK (
    pipeline_status IN (
      'uploaded',
      'queued',
      'extracting',
      'prepared',
      'validated',
      'awaiting_verification',
      'verified',
      'rejected'
    )
  ),
  extracted_payload JSONB,
  approved_payload JSONB,
  confidence_score NUMERIC(4, 3) CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)),
  captured_at DATE,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_by UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Attendance observations (preserves conflicting snapshots & source references)
CREATE TABLE IF NOT EXISTS public.attendance_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  import_batch_id UUID REFERENCES public.import_batches(id) ON DELETE SET NULL,
  source_page TEXT NOT NULL,
  data_origin TEXT NOT NULL DEFAULT 'snapshot' CHECK (data_origin IN ('snapshot', 'live_lms', 'manual')),
  attendance_pct NUMERIC(5, 2) CHECK (attendance_pct IS NULL OR (attendance_pct >= 0 AND attendance_pct <= 100)),
  captured_at DATE NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verified', 'disputed')),
  verified_by UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Academic records (assessments, assignments, curriculum progress)
CREATE TABLE IF NOT EXISTS public.academic_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  import_batch_id UUID REFERENCES public.import_batches(id) ON DELETE SET NULL,
  course_name TEXT NOT NULL,
  record_type TEXT NOT NULL CHECK (record_type IN ('Assessment', 'Assignment', 'Curriculum', 'Question Bank')),
  score_pct NUMERIC(5, 2) CHECK (score_pct IS NULL OR (score_pct >= 0 AND score_pct <= 100)),
  modules_completed INTEGER CHECK (modules_completed IS NULL OR modules_completed >= 0),
  modules_total INTEGER CHECK (modules_total IS NULL OR modules_total >= 0),
  source_name TEXT,
  recorded_at DATE,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verified')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Engagement & discipline observations
CREATE TABLE IF NOT EXISTS public.engagement_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  record_type TEXT NOT NULL,
  description TEXT NOT NULL,
  recorded_at DATE NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('unverified', 'verified')),
  recorded_by UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Communications (student & parent interactions)
CREATE TABLE IF NOT EXISTS public.communications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  coach_id UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  participant_type TEXT NOT NULL DEFAULT 'Student' CHECK (participant_type IN ('Student', 'Parent', 'Guardian')),
  channel TEXT NOT NULL DEFAULT 'Check-in' CHECK (channel IN ('Check-in', 'Call', 'Message', 'Email', 'Meeting')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  followup_due_at DATE,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Support cases (confidential coach-recorded cases)
CREATE TABLE IF NOT EXISTS public.support_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  assigned_coach_id UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  summary TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  is_confidential BOOLEAN NOT NULL DEFAULT TRUE,
  followup_due_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Career & placement readiness
CREATE TABLE IF NOT EXISTS public.career_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID UNIQUE NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  resume_status TEXT NOT NULL DEFAULT 'not_started' CHECK (resume_status IN ('not_started', 'draft', 'reviewed', 'ready')),
  projects_completed INTEGER NOT NULL DEFAULT 0 CHECK (projects_completed >= 0),
  mock_interviews_completed INTEGER NOT NULL DEFAULT 0 CHECK (mock_interviews_completed >= 0),
  placement_readiness TEXT NOT NULL DEFAULT 'early' CHECK (placement_readiness IN ('early', 'developing', 'ready', 'placed')),
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. AI recommendations (evidence-backed insights awaiting coach review)
CREATE TABLE IF NOT EXISTS public.ai_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  agent_run_id TEXT,
  signal_label TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('Critical', 'Needs attention', 'Info')),
  summary TEXT NOT NULL,
  recommended_action TEXT NOT NULL,
  evidence_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'accepted', 'dismissed')),
  reviewed_by UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Interventions (Suggested -> Pending approval -> Approved -> In progress -> Completed / Dismissed)
CREATE TABLE IF NOT EXISTS public.interventions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  recommendation_id UUID REFERENCES public.ai_recommendations(id) ON DELETE SET NULL,
  assigned_coach_id UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  intervention_type TEXT NOT NULL,
  reason TEXT NOT NULL,
  evidence_summary TEXT,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
  status TEXT NOT NULL DEFAULT 'Pending approval' CHECK (
    status IN ('Suggested', 'Pending approval', 'Approved', 'In progress', 'Completed', 'Dismissed')
  ),
  due_date DATE,
  approved_by UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Activity logs (audit trail)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_type TEXT NOT NULL CHECK (actor_type IN ('coach', 'agent', 'system')),
  actor_id UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  actor_label TEXT NOT NULL,
  action TEXT NOT NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
  source TEXT,
  result_status TEXT NOT NULL DEFAULT 'success' CHECK (result_status IN ('success', 'pending', 'failed')),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Coach settings
CREATE TABLE IF NOT EXISTS public.coach_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id UUID UNIQUE NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  attendance_alert_threshold NUMERIC(5, 2) NOT NULL DEFAULT 75.00,
  academic_alert_threshold NUMERIC(5, 2) NOT NULL DEFAULT 60.00,
  notifications JSONB NOT NULL DEFAULT '{}'::jsonb,
  monitoring_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  import_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_status ON public.students(status);
CREATE INDEX IF NOT EXISTS idx_students_coach ON public.students(assigned_coach_id);
CREATE INDEX IF NOT EXISTS idx_import_batches_student ON public.import_batches(student_id, imported_at DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON public.attendance_observations(student_id, captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_academic_student ON public.academic_records(student_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_engagement_student ON public.engagement_observations(student_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_communications_student ON public.communications(student_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_cases_student ON public.support_cases(student_id, status);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_student_status ON public.ai_recommendations(student_id, review_status);
CREATE INDEX IF NOT EXISTS idx_interventions_student_status ON public.interventions(student_id, status);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_student ON public.activity_logs(student_id, created_at DESC);

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_coaches_updated_at ON public.coaches;
CREATE TRIGGER trg_coaches_updated_at BEFORE UPDATE ON public.coaches
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_students_updated_at ON public.students;
CREATE TRIGGER trg_students_updated_at BEFORE UPDATE ON public.students
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_import_batches_updated_at ON public.import_batches;
CREATE TRIGGER trg_import_batches_updated_at BEFORE UPDATE ON public.import_batches
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_support_cases_updated_at ON public.support_cases;
CREATE TRIGGER trg_support_cases_updated_at BEFORE UPDATE ON public.support_cases
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_career_profiles_updated_at ON public.career_profiles;
CREATE TRIGGER trg_career_profiles_updated_at BEFORE UPDATE ON public.career_profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_interventions_updated_at ON public.interventions;
CREATE TRIGGER trg_interventions_updated_at BEFORE UPDATE ON public.interventions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_coach_settings_updated_at ON public.coach_settings;
CREATE TRIGGER trg_coach_settings_updated_at BEFORE UPDATE ON public.coach_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security (backend uses service role key; anon access is blocked by default)
ALTER TABLE public.coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagement_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coach_settings ENABLE ROW LEVEL SECURITY;
