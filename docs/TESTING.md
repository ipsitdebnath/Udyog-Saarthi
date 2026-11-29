# Udyog Saarthi – Quality Assurance & Testing Suite

## 1. Testing Philosophy & Objectives

Quality assurance in Udyog Saarthi prioritizes:
1. **Accessibility Compliance:** WCAG 2.1 AA standards, high contrast ratios, touch target sizes $\ge 44 \times 44$ pt, and voice-assisted navigation.
2. **Security & Role Boundaries:** Strict enforcement of multi-role authorization to prevent unauthorized access to administrative or candidate records.
3. **API Reliability:** Full coverage across all 15 controller modules and edge-case handling.
4. **Mobile Stability:** Static syntax verification ensuring zero unclosed tags, malformed JSX, or missing imports across the Expo Router structure.

---

## 2. Test Execution Commands

### 2.1 Run Master Regression Suite (API + Mobile Static Analysis)
```bash
# Ensure backend server is running on port 5001
PORT=5001 npm start &

# Run complete regression check
node test/mobile_regression.js && node server/test/regression.js
```

### 2.2 Run Backend API Regression Test Only
```bash
cd server
npm test
```

### 2.3 Run Mobile Static Analysis Only
```bash
node test/mobile_regression.js
```

---

## 3. Test Coverage Matrix

| Test Suite / Module | Verification Scope | Status |
| :--- | :--- | :--- |
| **Mobile Static Analysis** | 82 React Native JSX files in `app/` and `src/` | ✅ 82/82 Clean |
| **Module 1: Platform Health** | `GET /api/health` status check | ✅ Passed |
| **Module 2: Auth & Profile** | Token authentication, profile retrieval | ✅ Passed |
| **Module 3: Opportunity Explorer** | 10 vacancies, PSU/Govt filtering, detail retrieval | ✅ Passed |
| **Module 4: Saarthi AI** | Gemini job simplification and career chat | ✅ Passed |
| **Module 5: Applications & Reminders** | Application tracking and deadline reminders | ✅ Passed |
| **Module 6: Learning & Skills** | 8 lesson modules and category breakdown | ✅ Passed |
| **Module 7: CBT Mock Tests** | 3 mock exams, question palette, answer submission | ✅ Passed |
| **Module 8: Job Coach Connect** | Coach assignment retrieval, milestone tracking | ✅ Passed |
| **Module 9: Multi-Role Workflows** | Coach candidate caseload, Guardian ward visibility | ✅ Passed |
| **Module 10: Workplace Support** | Reasonable accommodation request tracking | ✅ Passed |
| **Module 11: Notification Center** | Centralized alerts, unread counts, mark as read | ✅ Passed |
| **Module 12: Role Security (RBAC)** | Candidate blocked with 403 Forbidden from admin/moderation/analytics | ✅ Passed |
| **Module 13: Admin Dashboard** | KPI statistics, user management, status toggle | ✅ Passed |
| **Module 14: Content Moderation** | Job verification queue and publish toggles | ✅ Passed |
| **Module 15: Platform Analytics** | Application funnel, confirmed placement registry | ✅ Passed |

**Overall Regression Score:** **27/27 Tests Passed (100% Success Rate)**
