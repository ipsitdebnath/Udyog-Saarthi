# Udyog Saarthi – Database Schema & Architecture

## 1. Database Overview

Udyog Saarthi uses **PostgreSQL 15+** managed via **Supabase Cloud**, supplemented by an active in-memory development store for rapid evaluation and offline readiness.

The database is structured into 19 relational entities organized across 6 numbered SQL migrations located in `database/migrations/`:

- `001_initial_schema.sql` – Core users, candidate profiles, protected disability profiles.
- `002_jobs_and_applications.sql` – Opportunities, saved jobs, applications, deadline reminders.
- `003_gemini_ai_cache.sql` – Gemini AI explanation caching and contextual prompt logging.
- `004_learning_and_mock_tests.sql` – Skill development modules, CBT mock tests, questions, and attempt scores.
- `005_coaching_and_workplace_support.sql` – Coach assignments, requests, session logs, and workplace accommodations.
- `006_admin_and_notifications.sql` – Confirmed placement registry, centralized notifications, and administrative audit trails.

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : "has"
    USERS ||--o| DISABILITY_PROFILES : "protects"
    USERS ||--o{ APPLICATIONS : "submits"
    USERS ||--o{ SAVED_JOBS : "saves"
    USERS ||--o{ REMINDERS : "schedules"
    USERS ||--o{ COACHING_REQUESTS : "requests"
    USERS ||--o{ WORKPLACE_SUPPORT_REQUESTS : "files"
    USERS ||--o{ NOTIFICATIONS : "receives"
    
    JOBS ||--o{ APPLICATIONS : "receives"
    JOBS ||--o{ SAVED_JOBS : "referenced_in"
    JOBS ||--o{ PLACEMENT_RECORDS : "results_in"
    
    USERS ||--o{ COACH_ASSIGNMENTS : "coach_or_candidate"
    COACH_ASSIGNMENTS ||--o{ COACHING_SESSIONS : "logs"
    
    MOCK_TESTS ||--o{ MOCK_QUESTIONS : "contains"
    MOCK_TESTS ||--o{ MOCK_TEST_ATTEMPTS : "records"
    LEARNING_RESOURCES ||--o{ USER_LEARNING_PROGRESS : "tracks"
```

---

## 3. Core Table Specifications

### 3.1 `public.users`
Stores user identities and multi-role assignments.
- `id` (UUID, Primary Key)
- `email` (VARCHAR, Unique, Not Null)
- `role` (VARCHAR, Check: `candidate`, `job_coach`, `parent_guardian`, `administrator`)
- `full_name` (VARCHAR, Not Null)
- `phone` (VARCHAR)
- `is_active` (BOOLEAN, Default: `true`)
- `created_at`, `updated_at` (TIMESTAMPTZ)

### 3.2 `public.candidate_profiles`
Vocational, educational, and preference data for job seekers.
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → `users.id`)
- `education` (VARCHAR)
- `skills` (TEXT)
- `preferred_sector` (VARCHAR)
- `preferred_location` (VARCHAR)
- `career_interests` (TEXT)
- `created_at`, `updated_at` (TIMESTAMPTZ)

### 3.3 `public.disability_profiles` *(Confidential / Protected)*
Disability category, optional UDID, Washington Group functional difficulties, and assistive needs.
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → `users.id`)
- `disability_category` (VARCHAR)
- `udid_number` (VARCHAR, Encrypted/Masked)
- `functional_difficulties` (JSONB)
- `assistive_devices` (TEXT)
- `scribe_required` (BOOLEAN)
- `compensatory_time_required` (BOOLEAN)

### 3.4 `public.jobs`
Recruitment notifications and vacancies with 4% PwD reservation specifications.
- `id` (UUID, Primary Key)
- `title` (VARCHAR, Not Null)
- `employer_name` (VARCHAR, Not Null)
- `sector` (VARCHAR: `Government`, `PSU`, `Private Sector`)
- `description` (TEXT)
- `simplified_description` (TEXT)
- `eligible_disabilities` (JSONB)
- `reservation_details` (JSONB)
- `application_deadline` (TIMESTAMPTZ)
- `official_url` (VARCHAR)
- `is_verified` (BOOLEAN, Default: `false`)
- `is_published` (BOOLEAN, Default: `true`)

### 3.5 `public.placement_records`
Confirmed employment outcomes verified by platform administrators.
- `id` (UUID, Primary Key)
- `candidate_id` (UUID, Foreign Key → `users.id`)
- `job_id` (UUID, Foreign Key → `jobs.id`)
- `candidate_name` (VARCHAR)
- `job_title` (VARCHAR)
- `employer_name` (VARCHAR)
- `sector` (VARCHAR)
- `placement_date` (DATE)
- `joining_status` (VARCHAR: `confirmed`, `pending_verification`)
- `monthly_remuneration` (NUMERIC)
- `workplace_accommodations_provided` (JSONB)
- `verified_by` (UUID, Foreign Key → `users.id`)

### 3.6 `public.notifications`
Centralized notifications for applications, coaching updates, accommodations, and reminders.
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → `users.id` or `'all'`)
- `title` (VARCHAR, Not Null)
- `message` (TEXT, Not Null)
- `type` (VARCHAR: `job_alert`, `coaching`, `support`, `system`)
- `action_route` (VARCHAR)
- `is_read` (BOOLEAN, Default: `false`)
- `created_at` (TIMESTAMPTZ)

---

## 4. Row Level Security (RLS) Policies

All tables in the Supabase PostgreSQL database have Row Level Security enabled:

```sql
-- Example: Candidate profiles can only be viewed and edited by their owner or administrators
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own candidate profile"
    ON public.candidate_profiles
    FOR ALL
    USING (auth.uid() = user_id OR auth.jwt() ->> 'role' = 'administrator');

-- Example: Disability profiles are restricted strictly to the candidate and their assigned coach
ALTER TABLE public.disability_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Strict disability profile access"
    ON public.disability_profiles
    FOR SELECT
    USING (
        auth.uid() = user_id 
        OR auth.uid() IN (SELECT coach_id FROM public.coach_assignments WHERE candidate_id = user_id AND is_active = true)
    );
```
