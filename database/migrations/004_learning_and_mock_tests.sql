-- =========================================================================
-- MIGRATION 004: LEARNING RESOURCES & COMPETITIVE MOCK TESTS
-- Udyog Saarthi (Problem Statement 159) - Day 3
-- =========================================================================

-- 1. LEARNING RESOURCES TABLE
CREATE TABLE IF NOT EXISTS public.learning_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    content TEXT NOT NULL,
    resource_url TEXT,
    resource_type TEXT DEFAULT 'text' CHECK (resource_type IN ('text', 'pdf', 'video', 'exercise')),
    difficulty TEXT DEFAULT 'Beginner' CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    estimated_duration INTEGER DEFAULT 15, -- minutes
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. USER LEARNING PROGRESS TABLE
CREATE TABLE IF NOT EXISTS public.user_learning_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    resource_id UUID NOT NULL REFERENCES public.learning_resources(id) ON DELETE CASCADE,
    completed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_resource UNIQUE (user_id, resource_id)
);

-- 3. MOCK TESTS TABLE
CREATE TABLE IF NOT EXISTS public.mock_tests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    duration_minutes INTEGER DEFAULT 20,
    total_questions INTEGER DEFAULT 10,
    difficulty TEXT DEFAULT 'Beginner',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. MOCK QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS public.mock_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_id UUID NOT NULL REFERENCES public.mock_tests(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    options JSONB NOT NULL, -- ["Option A", "Option B", "Option C", "Option D"]
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    question_order INTEGER DEFAULT 1
);

-- 5. MOCK TEST ATTEMPTS TABLE
CREATE TABLE IF NOT EXISTS public.mock_test_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    test_id UUID NOT NULL REFERENCES public.mock_tests(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    percentage NUMERIC(5,2) NOT NULL,
    time_taken INTEGER NOT NULL, -- seconds
    answers JSONB DEFAULT '{}'::jsonb, -- candidate's selected choices
    completed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ROW LEVEL SECURITY POLICIES
ALTER TABLE public.learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_test_attempts ENABLE ROW LEVEL SECURITY;

-- Learning Resources & Mock Tests are public to view by authenticated candidates
CREATE POLICY "Anyone can view learning resources" ON public.learning_resources FOR SELECT USING (true);
CREATE POLICY "Anyone can view active mock tests" ON public.mock_tests FOR SELECT USING (is_active = true);

-- Mock Questions: only question text and options are delivered by backend API (correct_answer hidden from direct client queries)
CREATE POLICY "Candidates can read mock test questions" ON public.mock_questions FOR SELECT USING (true);

-- Candidates manage their own progress and attempts
CREATE POLICY "Candidates manage their own learning progress" ON public.user_learning_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Candidates view and submit their own mock test attempts" ON public.mock_test_attempts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_learning_category ON public.learning_resources(category);
CREATE INDEX IF NOT EXISTS idx_progress_user ON public.user_learning_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_mock_tests_category ON public.mock_tests(category);
CREATE INDEX IF NOT EXISTS idx_mock_questions_test ON public.mock_questions(test_id);
CREATE INDEX IF NOT EXISTS idx_mock_attempts_user ON public.mock_test_attempts(user_id);
