-- =========================================================================
-- MIGRATION 006: ADMIN AUDIT LOGS, NOTIFICATIONS & CONFIRMED PLACEMENTS
-- Udyog Saarthi (Problem Statement 159) - Day 4
-- =========================================================================

-- 1. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('job_alert', 'deadline', 'application', 'coaching', 'support', 'system')),
    related_id TEXT, -- e.g. jobId, applicationId, coachingRequestId
    action_route TEXT, -- e.g. '/applications/123', '/coaching'
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. CONFIRMED PLACEMENT RECORDS TABLE (DISTINCT FROM SELECTION)
CREATE TABLE IF NOT EXISTS public.placement_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
    employer_name TEXT NOT NULL,
    job_title TEXT NOT NULL,
    sector TEXT NOT NULL,
    placement_date DATE NOT NULL,
    joining_status TEXT DEFAULT 'confirmed' CHECK (joining_status IN ('confirmed', 'joined', 'under_probation', 'completed_probation')),
    monthly_remuneration NUMERIC(10,2),
    workplace_accommodations_provided TEXT[],
    verified_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. ADMINISTRATIVE AUDIT LOG TABLE
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL, -- e.g. 'VERIFY_JOB', 'ASSIGN_COACH', 'DEACTIVATE_USER'
    target_entity TEXT NOT NULL, -- 'jobs', 'users', 'coach_assignments'
    target_id TEXT NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES FOR FAST RETRIEVAL
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_placement_candidate ON public.placement_records(candidate_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON public.admin_audit_logs(created_at);
