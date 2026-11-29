# Udyog Saarthi – 5-7 Minute Demonstration Walkthrough Script

**Problem Statement 159:** Smart Automation / Accessible Employment Ecosystem for Persons with Disabilities (PwDs).  
**Evaluation Audience:** Hackathon Judges, Technical Evaluators, DEPwD Representatives.

---

## ⏱️ Timeline Summary

| Time | Segment | Role / Screen | Key Highlight |
| :--- | :--- | :--- | :--- |
| **0:00 - 1:00** | Introduction & Problem Context | Landing / Overview | National mandate under 4% PwD reservation & RPwD Act 2016 |
| **1:00 - 3:00** | Candidate Journey & AI Assistance | Candidate (*Aarav Sharma*) | Job Explorer, AI Simplification, Mock Test, Accessibility Toolbar |
| **3:00 - 4:15** | Job Coach Mentorship & Session Log | Job Coach (*Dr. Sundaram Rao*) | Coach Portal, Candidate Workloads, Session Logger Modal |
| **4:15 - 5:15** | Family & Legal Guardian Portal | Parent (*Smt. Sunita Sharma*) | Consent-based visibility, Medical Privacy Guardrails |
| **5:15 - 6:30** | Administration, Moderation & Analytics | Administrator (*Shri Rajesh Verma*) | Content Verification, Application Funnel, Confirmed Placement Registry |
| **6:30 - 7:00** | Architectural Hardening & Q&A | Terminal / Docs | 27 Passed Regression Tests, 82 Clean Mobile Files, WCAG 2.1 AA |

---

## 🎬 Step-by-Step Walkthrough Guide

### Step 1: Candidate Experience (Aarav Sharma)
1. **Launch App:** Open mobile app on Expo Go or iOS/Android emulator.
2. **Accessible Greeting:** Note the personalized greeting: *"Namaste, Aarav 👋 • Candidate (4% Reservation Program)"* and unread alert counter.
3. **Accessibility Toolbar:**
   - Tap the floating **A11y** toolbar.
   - Adjust Font Scale ($120\%$) and toggle **High Contrast Mode** to demonstrate instant UI adaptation.
   - Tap Voice Assistance to hear Text-to-Speech output in Indian English (`en-IN`).
4. **Opportunity Explorer (`/jobs`):**
   - Filter by **PSU** or **Government**.
   - Tap on **Junior Secretariat Assistant (PwD Quota)**.
   - Tap **"Simplify Notification with AI"**: Google Gemini synthesizes dense legal gazette text into plain points:
     - *What You Will Do*
     - *Eligibility Criteria*
     - *Reservation Quota (ASD & Multiple Disabilities)*
     - *Scribe & 20 min/hr Compensatory Time Guarantee*
5. **Skill Development & CBT Mock Test (`/learning`):**
   - Open Computer Navigation lesson and mark it completed.
   - Open **Mock Test 1: Computer Proficiency** and answer questions.
   - View instant score ($80\%$) and explanation palette.
6. **Notification Center (`/notifications`):**
   - Tap the notification bell icon.
   - View categories: *Job Alerts*, *Coaching*, *Support*.
   - Tap a notification to navigate directly to the target record.

---

### Step 2: Instant Persona Switcher
1. Navigate to **Profile Tab (`/(tabs)/profile`)**.
2. Tap **"Switch Demo Persona"** (or use the one-tap buttons on the Sign In screen).
3. Select **Dr. Sundaram Rao (Job Coach)**.
4. An alert confirms permissions and session tokens have been instantly switched.

---

### Step 3: Job Coach Workspace (`/coach`)
1. View coach identity banner: *Senior Vocational Rehabilitation Consultant, NIEPMD*.
2. Review **My Assigned Candidates**: Note Aarav Sharma and Rohan Gupta.
3. Tap **"Log Coaching Session"**:
   - Select Candidate: *Aarav Sharma*.
   - Category: *CBT Exam Prep & Scribe Rules*.
   - Observations: *Candidate demonstrates strong typing accuracy*.
   - Tap **Submit Session Record** -> Instantly recorded in database!

---

### Step 4: Parent & Guardian Portal (`/guardian`)
1. From Persona Switcher, select **Smt. Sunita Sharma (Parent/Guardian)**.
2. Point out the statutory **RPwD Act Privacy Notice**:
   > *"Under RPwD Act 2016 guidelines, medical diagnosis and UDID registration details are kept confidential. Guardians have access to exam schedules, application progress, and vocational coaching updates."*
3. View ward's active applications (NIEPMD JSA and SBI Clerical Assistant).
4. Tap **"Call Coach"** or **"Email"** to demonstrate one-touch contact with Dr. Sundaram Rao.
5. Review approved exam accommodations (NVDA workstation & extra time).

---

### Step 5: Administrator Console (`/admin`)
1. Switch persona to **Shri Rajesh Verma (Joint Director, DEPwD)**.
2. Open **Administrator Console**:
   - **KPI Overview:** Live metrics across candidates, coaches, vacancies, and exams.
   - **User Management (`/admin/users`):** Search users, filter by role, toggle account status.
   - **Coach Workloads (`/admin/coaches`):** View caseloads and reassign candidate wards.
   - **Content Moderation (`/admin/moderation`):** Verify official gazette notices and toggle publication.
   - **Platform Analytics & Placements (`/admin/analytics`):**
     - Review Application Pipeline Funnel ($100\%$ applied $\rightarrow$ $25\%$ confirmed).
     - Inspect **Verified Placement Records**: Confirmed joining of Meera Patel at State Bank of India with ₹26,000/month salary and assistive accommodations.

---

### Step 6: Code Quality & Test Verification
1. Run master regression suite:
   ```bash
   node test/mobile_regression.js && node server/test/regression.js
   ```
2. Show output: **27/27 API Tests Passed**, **82 Mobile Files Parsed with Zero Errors**.
