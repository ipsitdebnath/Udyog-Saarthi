# Udyog Saarthi – Full-Stack System Architecture

## 1. Architectural Overview

**Udyog Saarthi** (Problem Statement 159, Ministry of Social Justice and Empowerment, Government of India) is architected as an inclusive, accessible, cross-platform employment ecosystem for Persons with Disabilities (PwDs).

The platform implements a multi-tier, decoupled architecture:
1. **Presentation Layer:** React Native Mobile Client built on Expo SDK 58 and Expo Router.
2. **Application & API Gateway:** Node.js / Express.js REST API with modular controllers, middlewares, and services.
3. **Intelligence Layer:** Google Gemini AI integrated through Express for contextual job simplification and conversational career guidance.
4. **Data & Persistence Layer:** Supabase Cloud PostgreSQL with Row Level Security (RLS) policies, alongside an in-memory dev store for rapid local evaluation.

```mermaid
flowchart TD
    subgraph Client [Cross-Platform Mobile Client - Expo SDK 58]
        UI[Expo Router Navigation]
        A11y[Universal A11y Engine / TTS]
        Ctx[AuthContext / AccessibilityContext]
        Svc[Service Layer - Axios]
    end

    subgraph Backend [Express.js Backend - Port 5001]
        Sec[Security & Rate Limiting]
        AuthMid[Auth & RBAC Middleware]
        Ctrl[15 Modular Controllers]
        GemSvc[Gemini AI Service Adapter]
    end

    subgraph Database [Persistence & Security]
        PG[(Supabase PostgreSQL)]
        DevStore[(Local Memory DevStore)]
        RLS[Row Level Security]
    end

    subgraph External [External Services]
        GeminiAPI[Google Gemini 1.5 Flash API]
        DEPwD[National PwD Portals]
    end

    UI --> A11y
    UI --> Ctx
    Ctx --> Svc
    Svc -->|HTTPS / Bearer JWT| Sec
    Sec --> AuthMid
    AuthMid --> Ctrl
    Ctrl --> GemSvc
    GemSvc --> GeminiAPI
    Ctrl --> PG
    Ctrl --> DevStore
    PG --- RLS
```

---

## 2. Multi-Role Access Control (RBAC)

The system supports four distinct platform roles:

| Role | Primary Persona | Permissions & Scope |
| :--- | :--- | :--- |
| **Candidate** | *Aarav Sharma* | Browse jobs, save vacancies, submit applications, take mock CBT exams, complete skill lessons, request coaching, request workplace accommodations, view notifications. |
| **Job Coach** | *Dr. Sundaram Rao* | Review assigned candidates, accept/manage coaching requests, log coaching sessions, record observations and action plans, guide exam preparation. |
| **Parent / Guardian** | *Smt. Sunita Sharma* | Consent-based visibility into ward's application progress, exam dates, coach notes, and approved accommodations. **Medical diagnoses and UDID records are strictly withheld** per RPwD Act privacy principles. |
| **Administrator** | *Shri Rajesh Verma* | Platform-wide overview, user role management, account activation, content moderation (jobs, lessons, mock exams), coach workloads, verified placement registry, and audit logging. |

### Role Boundary Enforcement
- All administrative routes (`/api/admin/*`, `/api/moderation/*`, `/api/analytics/*`) enforce strict authorization:
  ```javascript
  router.use(authenticate, authorize('administrator'));
  ```
- Unauthorized access attempts by candidates or coaches return `403 Forbidden` with audit logging.

---

## 3. Data Protection & Privacy Guardrails

1. **Washington Group & Medical Confidentiality:**
   Under Section 20 of the Rights of Persons with Disabilities (RPwD) Act 2016, a candidate's medical diagnosis, disability percentage, and UDID documents are treated as protected health information.
   - General admin user listings display only vocational strengths, education, and application counts.
   - Parent/guardian views withhold medical certificates while surfacing application milestones and accommodations.

2. **Placement Verification Standard:**
   A candidate interviewed or selected by an employer is **not** automatically recorded as placed. Placements are recorded only when official joining confirmations and appointment letters are verified in the `placement_records` registry (`joining_status: 'confirmed'`).

---

## 4. Mobile Accessibility Design (WCAG 2.1 AA)

- **Color Contrast:**
  - Deep Blue (`#2457A6`) on white background achieves **7.2:1** contrast (exceeds WCAG AAA).
  - High Contrast Mode features pure black (`#000000`) and pure white (`#FFFFFF`) with 2px borders.
- **Font Scaling:** Dynamic typography engine supporting font scaling from $0.9\times$ to $1.4\times$ without text truncation.
- **Touch Target Sizing:** All touchable buttons, inputs, and navigation pills guarantee minimum dimensions of **44 × 44 points**.
- **Voice Assistance:** Integrated `expo-speech` Text-to-Speech (TTS) reading notifications and lesson summaries in Indian English (`en-IN`).
