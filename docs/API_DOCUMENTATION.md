# Udyog Saarthi – Complete REST API Specification

**Base URL:** `http://localhost:5001/api` (Development) / `https://api.udyogsaarthi.gov.in/api` (Production)  
**Standard Headers:**
- `Content-Type: application/json`
- `Authorization: Bearer <token>`
- `x-mock-user-id: <uuid>` (Development persona header)

---

## 1. Authentication & Profile

### `POST /api/auth/register`
Create a new user account.
```json
// Request
{
  "email": "candidate@example.gov.in",
  "password": "SecurePassword123",
  "fullName": "Aarav Sharma",
  "phone": "9876543210",
  "role": "candidate"
}
```

### `GET /api/profile` or `GET /api/profile/me`
Retrieve candidate vocational profile and protected disability profile.

### `POST /api/profile/me`
Upsert candidate vocational and accommodation preferences.

---

## 2. Opportunity Explorer

### `GET /api/jobs`
List all published and verified vacancies. Supports query parameters:
- `search`: Keyword search in title, employer, description.
- `sector`: `Government`, `PSU`, `Private Sector`.
- `disability`: Filter by eligible disability category.

### `GET /api/jobs/:id`
Retrieve comprehensive details of a single vacancy, including official gazette URLs, reservation category, age relaxations, and compensatory time policies.

### `POST /api/jobs/:id/save`
Save/bookmark a job vacancy.

---

## 3. Saarthi AI Career Assistant & Simplifier

### `POST /api/ai/simplify`
Simplify complex government gazette recruitment notifications into plain, easy-to-understand points.
```json
// Request
{
  "jobId": "00000000-0000-0000-0000-000000000101",
  "jobDescription": "Official gazette text..."
}
// Response
{
  "success": true,
  "data": {
    "whatYouWillDo": "Type letters and save documents on office computers.",
    "eligibility": "12th Pass with basic typing skill.",
    "reservationAndSupport": "4% quota reserved for Multiple Disabilities and ASD.",
    "howToApply": "Submit form online before 20 Dec 2026."
  }
}
```

### `POST /api/assistant/chat`
Ask career, exam preparation, and accommodation questions to Saarthi AI.

---

## 4. Job Applications & Reminders

### `GET /api/applications`
List current candidate's active and submitted applications with status badges (`applied`, `examination`, `interview`, `selected`, `confirmed_placed`).

### `POST /api/applications`
Record an application submitted on official recruitment portals.

### `GET /api/reminders`
Retrieve application deadlines and admit card download dates.

---

## 5. Learning & CBT Mock Tests

### `GET /api/learning/resources`
List all accessible learning lessons. Filter by `category` (`Basic Computer Skills`, `General Awareness`, `Workplace Readiness`).

### `POST /api/learning/resources/:id/complete`
Mark a lesson completed and earn progress milestones.

### `GET /api/mock-tests`
List Computer-Based Test (CBT) mock exam papers with questions and time limits.

### `POST /api/mock-tests/:id/attempt`
Submit answers for a mock exam and receive instant scoring and answer key breakdown.

---

## 6. Job Coach Connect & Mentorship

### `GET /api/coaching/assignment`
Get details of the certified job coach assigned to the candidate.

### `GET /api/coaching/candidates` *(Coach / Admin)*
List all candidates assigned to the authenticated job coach.

### `POST /api/coaching/sessions` *(Coach)*
Record and log a completed coaching session with candidate feedback, observed strengths, and homework action items.

### `GET /api/coaching/ward` *(Parent / Guardian)*
Consent-based ward progress overview for parents/guardians with sensitive medical diagnosis records withheld.

---

## 7. Workplace Support & Reasonable Accommodations

### `GET /api/support/requests`
List all reasonable accommodation requests submitted under Section 20 of RPwD Act 2016.

### `POST /api/support/requests`
Submit an accommodation request (e.g., NVDA Screen Reader, Ergonomic Keyboard, Scribe Facility).

---

## 8. Centralized Notifications

### `GET /api/notifications`
Retrieve real-time notifications for the logged-in user. Returns `unreadCount` and filtered items.

### `PATCH /api/notifications/:id/read`
Mark a single notification as read.

### `POST /api/notifications/read-all`
Mark all notifications as read for current user.

---

## 9. Administrator & Content Moderation

### `GET /api/admin/dashboard` *(Admin)*
Executive KPI summary of platform statistics: registered candidates, active coaches, applications, placements, and exam stats.

### `GET /api/admin/users` *(Admin)*
List users with search, status, and role filters.

### `PATCH /api/admin/users/:id/status` *(Admin)*
Activate or suspend a user account.

### `GET /api/moderation/jobs` *(Admin)*
Queue of job postings for gazette verification and publication toggle.

### `PATCH /api/moderation/jobs/:id` *(Admin)*
Verify and publish job notifications.

---

## 10. Platform Analytics & Placements Registry

### `GET /api/analytics/overview` *(Admin)*
Aggregated platform metrics and employment funnel statistics.

### `GET /api/analytics/placements` *(Admin)*
Registry of confirmed placement records with employer names, salaries, and workplace accommodations provided.

### `POST /api/analytics/placements` *(Admin)*
Officially record and confirm a verified placement outcome.
