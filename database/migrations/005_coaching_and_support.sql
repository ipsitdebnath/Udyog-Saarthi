-- =========================================================================
-- MIGRATION 005: JOB COACH ASSISTANCE, PROGRESS SESSIONS & WORKPLACE SUPPORT
-- Udyog Saarthi (Problem Statement 159) - Day 3
-- =========================================================================

-- 1. COACH ASSIGNMENTS TABLE
CREATE TABLE IF NOT EXISTS public.coach_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    coach_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    coach_name TEXT NOT NULL,
    coach_organization TEXT,
    coach_specialization TEXT[],
    coach_phone TEXT,
    coach_email TEXT,
    languages_supported TEXT[],
    assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    CONSTRAINT unique_candidate_coach UNIQUE (candidate_id, coach_id)
);

-- 2. COACHING REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.coaching_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    coach_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    assistance_types TEXT[] NOT NULL,
    communication_preference TEXT NOT NULL,
    preferred_date DATE,
    preferred_time TEXT,
    notes TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'completed', 'cancelled')),
    coach_response TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. COACHING SESSIONS TABLE
CREATE TABLE IF NOT EXISTS public.coaching_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    coach_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.coaching_requests(id) ON DELETE SET NULL,
    session_date DATE NOT NULL,
    session_time TEXT,
    session_type TEXT NOT NULL,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    topics_covered TEXT,
    skills_practised TEXT[],
    candidate_feedback TEXT,
    coach_notes TEXT,
    next_steps TEXT,
    duration_minutes INTEGER DEFAULT 45,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. WORKPLACE SUPPORT REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.workplace_support_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
    employer_name TEXT,
    category TEXT NOT NULL CHECK (category IN ('Assistive Technology', 'Physical Accessibility', 'Communication Support', 'Travel & Transit', 'Flexible Schedule', 'Other')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    justification TEXT,
    status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'in_progress', 'resolved', 'rejected')),
    resolution_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES FOR QUERY OPTIMIZATION
CREATE INDEX IF NOT EXISTS idx_coach_assignments_candidate ON public.coach_assignments(candidate_id);
CREATE INDEX IF NOT EXISTS idx_coaching_requests_user ON public.coaching_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_coaching_requests_status ON public.coaching_requests(status);
CREATE INDEX IF NOT EXISTS idx_coaching_sessions_user ON public.coaching_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_workplace_support_user ON public.workplace_support_requests(user_id);
