# Udyog Saarthi (Problem Statement 159)

> **"Every Ability Deserves an Opportunity"**

**Official Project Title:** Udyog Saarthi App - Progressive Web-based Application for Adults undergoing Job Coaching for opportunities under 4% reservation in NIEPMD and other Institutions.  
**Sponsoring Organization:** Ministry of Social Justice and Empowerment, Government of India.  
**Domain:** Smart Automation / Social Impact / Accessible Employment Ecosystem.  
**Primary Framework:** Cross-Platform Mobile Application using React Native & Expo (strictly **Expo SDK 58**).  
**Backend:** Node.js, Express.js REST APIs, PostgreSQL & Supabase Cloud, Google Gemini AI.

---

## 🌟 Mission & Philosophy

**Udyog Saarthi** is an accessible, multi-role employment assistance platform engineered for Persons with Disabilities (PwDs)—specifically empowering individuals with Intellectual Disability, Autism Spectrum Disorder, Multiple Disabilities, Mental Illness, and Specific Learning Disabilities.

The ecosystem guides candidates across their entire employment journey:

$$\text{Discover} \longrightarrow \text{Understand} \longrightarrow \text{Prepare} \longrightarrow \text{Apply} \longrightarrow \text{Qualify} \longrightarrow \text{Get Placed} \longrightarrow \text{Workplace Support}$$

---

## 🚀 4-Day Development Journey Summary

Udyog Saarthi was constructed across 4 structured development days:

### Day 1: Foundation & Candidate Experience
- Cross-platform React Native client with Expo SDK 58 and Expo Router file-based routing.
- High-contrast, WCAG 2.1 AA design system with national government aesthetics (#2457A6 deep blue, #168C83 teal, #F7F9FC slate).
- Supabase Auth integration, session management, and Row Level Security.
- Express REST backend (`server/`) with PostgreSQL migrations.
- 5-step guided candidate profile wizard and vocational setup.
- Floating Universal Accessibility Toolbar (`A11y`) featuring dynamic font scaling (90%–140%), high-contrast toggle, and Text-to-Speech (TTS) in Indian English (`en-IN`).

### Day 2: Opportunity Explorer & AI Gazette Simplification
- Opportunity Explorer with live keyword search, sector filtering (Government, PSU, Private), and eligible disability badges.
- Vacancy detail screens highlighting 4% PwD reservation details and age relaxations.
- Google Gemini AI Job Simplification engine: converts dense, intimidating legal gazette notifications into plain, structured points.
- Saved jobs bookmarking and application recording tracker with deadline reminders.

### Day 3: AI Career Assistant, Learning & Job Coach Connect
- Saarthi AI Career Assistant chat interface powered by contextual Gemini prompts.
- Accessible Skill Development modules with progress tracking and duration indicators.
- Computer-Based Test (CBT) Mock Exams with color-coded question palettes, timers, and instant scoring.
- Job Coach Connect module pairing candidates with certified vocational coaches (Dr. Sundaram Rao, NIEPMD).
- Workplace Support & Reasonable Accommodation requests under Section 20 of RPwD Act 2016.

### Day 4 (Final Master Integration): Admin, Moderation, Analytics, Workflows & QA
- **Administrator Dashboard:** Comprehensive KPI overview (candidates, coaches, vacancies, coaching sessions, exam pass rates).
- **User Oversight:** Role management, account status toggles, and coach caseload reassignments.
- **Content Moderation:** Verification workflows for recruitment gazette notifications and skill development lessons.
- **Platform Analytics & Verified Placements:** Employment funnel visualization and official registry of confirmed placements (strictly distinguishing interviewed candidates from confirmed appointments).
- **Centralized Notification Center:** Filterable real-time alerts (Job Alerts, Coaching, Support) with unread counters and direct route navigation.
- **Multi-Role Workflows & Dedicated Portals:**
  - Dedicated **Job Coach Workspace** (`/coach`) with candidate caseloads and session logger.
  - Dedicated **Parent / Guardian Portal** (`/guardian`) with consent-based visibility and protected medical privacy.
  - 1-Tap **Demo Persona Switcher** for instant hackathon evaluation.
- **Quality Assurance & Hardening:** Master automated regression test suite (**27/27 tests passed**), mobile static analysis (**82/82 clean files**), rate limiting, security headers, Dockerfile, and Render deployment manifests.

---

## 👥 Multi-Role Demo Personas & Credentials

The platform includes 4 pre-configured personas for instant evaluation. Use the **1-Tap Demo Switcher** on the Sign In screen or Profile tab to switch between roles:

| Role | Persona Name | Email | Organization / Focus |
| :--- | :--- | :--- | :--- |
| **Candidate** | *Aarav Sharma* | `aarav.candidate@example.gov.in` | Higher Secondary • Data Entry & Typing • ASD Support |
| **Job Coach** | *Dr. Sundaram Rao* | `sundaram.coach@niepmd.gov.in` | Sr. Vocational Rehabilitation Consultant • NIEPMD |
| **Parent / Guardian** | *Smt. Sunita Sharma* | `sunita.guardian@example.gov.in` | Mother & Legal Representative of Aarav Sharma |
| **Administrator** | *Shri Rajesh Verma* | `rajesh.verma@disabilityaffairs.gov.in` | Joint Director • DEPwD, Government of India |

---

## 🛠️ Quick Start & Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo Go app on your mobile device (or iOS Simulator / Android Emulator)

### 1. Start the Backend API Server
```bash
cd server
npm install
PORT=5001 npm start
```
*Backend runs on port `5001` (avoiding macOS port 5000 AirPlay collision).*  
*Health Check: http://localhost:5001/api/health*

### 2. Start the Mobile Client
```bash
# In the root project directory
npm install
npm start
```
*Scan the QR code with Expo Go (Android) or Camera (iOS).*

### 3. Run Automated Regression Test Suites
```bash
# Runs full static syntax check and API regression test suite
node test/mobile_regression.js && node server/test/regression.js
```

---

## 📂 Project Architecture & Directory Layout

```
Udyog-Saarthi/
├── app/                                 # Expo Router Screen Routes
│   ├── _layout.js                       # Root App Layout & Providers
│   ├── index.js                         # Welcoming Landing Screen
│   ├── (auth)/                          # Authentication (Login, Register)
│   ├── (tabs)/                          # Bottom Tab Navigation
│   │   ├── index.js                     # Candidate Dashboard
│   │   ├── jobs.js                      # Opportunity Explorer
│   │   ├── learning.js                  # Skill Development & Mock Tests
│   │   ├── assistant.js                 # Saarthi AI Career Assistant
│   │   └── profile.js                   # Profile, Consoles & Persona Switcher
│   ├── admin/                           # Administrator Module
│   │   ├── index.js                     # Admin KPI Dashboard
│   │   ├── users.js                     # User Role Management
│   │   ├── coaches.js                   # Coach Caseload Management
│   │   ├── candidates.js                # Vocational Profiles Overview
│   │   ├── moderation.js                # Job & Learning Content Moderation
│   │   └── analytics.js                 # Platform Analytics & Placements Registry
│   ├── coach/                           # Job Coach Portal & Session Logger
│   │   └── index.js
│   ├── guardian/                        # Parent / Guardian Support Portal
│   │   └── index.js
│   ├── notifications/                   # Centralized Notification Center
│   │   └── index.js
│   ├── jobs/[id].js                     # Vacancy Detail & AI Simplification
│   ├── coaching/                        # Coaching Progress Tracker
│   └── support/                         # Workplace Accommodations
│
├── src/                                 # Shared Source Code
│   ├── components/                      # Common & Feature UI Components
│   ├── constants/                       # Colors, Spacing, Role Definitions
│   ├── context/                         # AuthContext, AccessibilityContext
│   ├── services/                        # 11 Axios API Client Services
│   └── utils/                           # Storage & Accessibility Helpers
│
├── server/                              # Node.js / Express Backend
│   ├── src/
│   │   ├── config/database.js           # Supabase & Verified Memory Store
│   │   ├── controllers/                 # 15 Modular REST Controllers
│   │   ├── middleware/                  # Auth, RBAC, Rate Limiting, Errors
│   │   ├── routes/                      # 15 Express Route Files
│   │   ├── services/                    # Gemini AI & Matching Services
│   │   └── server.js                    # Server Bootstrapper
│   ├── test/regression.js               # 27-Check Master Regression Suite
│   ├── Dockerfile                       # Production Container
│   ├── Procfile                         # Heroku / Railway Process File
│   └── render.yaml                      # Render Deployment Blueprint
│
├── database/migrations/                 # 6 PostgreSQL Schema Migrations
├── docs/                                # Technical Documentation
│   ├── ARCHITECTURE.md                  # System Architecture & RBAC
│   ├── DATABASE.md                      # Schemas & Table Specifications
│   ├── API_DOCUMENTATION.md             # Complete REST API Reference
│   ├── DEMO_GUIDE.md                    # 5-7 Minute Evaluation Script
│   ├── DEPLOYMENT.md                    # Production Deployment Guide
│   └── TESTING.md                       # QA & Regression Test Documentation
└── test/mobile_regression.js            # Mobile JSX Static Syntax Analyzer
```

---

## 🔒 Statutory Alignment & Privacy Guardrails

1. **Rights of Persons with Disabilities (RPwD) Act 2016:**
   - Enforces 4% statutory reservation tracking in central and state vacancies.
   - Scribe facility requisition and 20 minutes/hour compensatory time guarantees.
   - Strict medical diagnosis and UDID privacy protections: sensitive diagnosis documents are withheld from administrative listings and parent views.

2. **Web Content Accessibility Guidelines (WCAG 2.1 AA):**
   - High contrast ratios (exceeding 7:1 for primary deep blue).
   - Minimum touch targets $\ge 44 \times 44$ pt across all interactive elements.
   - Text-to-Speech (TTS) screen reading support.

3. **Confirmed Placement Verification:**
   - Distinguishes interviewed or selected candidates from confirmed placements. Placements are recorded only when appointment letters and joining confirmations are officially verified.

---

## 📄 License & Attribution

Developed for **Problem Statement 159**, Ministry of Social Justice and Empowerment, Government of India.  
Lead Developer: **Ipsit Debnath** (`ipsitdebnath5@gmail.com`).
