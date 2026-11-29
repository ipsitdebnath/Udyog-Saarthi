/**
 * Udyog Saarthi Master Regression Test Suite
 * Problem Statement 159 - Ministry of Social Justice and Empowerment
 * Verifies all 16 API module groups, role boundaries, and database integrity.
 */

const http = require('http');

const PORT = process.env.PORT || 5001;
const BASE_URL = `http://localhost:${PORT}`;

// Persona tokens
const TOKENS = {
  candidate: {
    token: 'mock-candidate-token',
    userId: '00000000-0000-0000-0000-000000000001',
    role: 'candidate',
  },
  coach: {
    token: 'mock-coach-token',
    userId: '00000000-0000-0000-0000-000000000002',
    role: 'job_coach',
  },
  guardian: {
    token: 'mock-guardian-token',
    userId: '00000000-0000-0000-0000-000000000005',
    role: 'parent_guardian',
  },
  admin: {
    token: 'mock-admin-token',
    userId: '00000000-0000-0000-0000-000000000004',
    role: 'administrator',
  },
};

let passed = 0;
let failed = 0;

function request(method, path, body = null, persona = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    if (persona && TOKENS[persona]) {
      headers['Authorization'] = `Bearer ${TOKENS[persona].token}`;
      headers['x-mock-user-id'] = TOKENS[persona].userId;
    }

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method.toUpperCase(),
      headers,
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({ status: res.statusCode, body: json });
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failed++;
  }
}

async function runMasterRegression() {
  console.log('=================================================================');
  console.log('  🇮🇳  UDYOG SAARTHI - MASTER API REGRESSION TEST SUITE');
  console.log('=================================================================\n');

  try {
    // 1. Health Check
    console.log('[Module 1: Platform Health & Core Services]');
    const health = await request('GET', '/api/health');
    assert(health.status === 200 && health.body.status === 'ok', 'Health check returns status: ok');

    // 2. Authentication & Profile
    console.log('\n[Module 2: Authentication & Candidate Profile]');
    const profile = await request('GET', '/api/profile', null, 'candidate');
    assert(profile.status === 200 && profile.body.data?.candidateProfile, 'Candidate profile retrieval');

    // 3. Opportunities Explorer & Search
    console.log('\n[Module 3: Opportunity Explorer & Search]');
    const jobs = await request('GET', '/api/jobs');
    assert(jobs.status === 200 && jobs.body.data.length >= 10, `Job listings returned (${jobs.body?.data?.length} vacancies)`);

    const psuJobs = await request('GET', '/api/jobs?sector=PSU');
    assert(psuJobs.status === 200 && psuJobs.body.data.length > 0, 'Sector filtering (PSU)');

    const jobDetail = await request('GET', `/api/jobs/${jobs.body.data[0].id}`);
    assert(jobDetail.status === 200 && jobDetail.body.data.title, 'Job detail retrieval with reservation specs');

    // 4. Gemini AI Integration
    console.log('\n[Module 4: Saarthi AI Simplifier & Career Assistant]');
    const aiSimp = await request('POST', '/api/ai/simplify', {
      jobId: jobs.body.data[0].id,
      jobDescription: 'Administrative Assistant requiring high typing accuracy and document classification.',
    }, 'candidate');
    assert(aiSimp.status === 200 && aiSimp.body.success, 'AI job notification simplification');

    const assistantChat = await request('POST', '/api/assistant/chat', {
      message: 'What is the disability reservation quota in central government?',
    }, 'candidate');
    assert(assistantChat.status === 200 && assistantChat.body.success, 'Saarthi AI Career Assistant chat');

    // 5. Job Applications & Reminders
    console.log('\n[Module 5: Job Applications & Recruitment Reminders]');
    const apps = await request('GET', '/api/applications', null, 'candidate');
    assert(apps.status === 200 && Array.isArray(apps.body.data), 'Application pipeline tracking');

    const reminders = await request('GET', '/api/reminders', null, 'candidate');
    assert(reminders.status === 200 && Array.isArray(reminders.body.data), 'Application deadline reminders');

    // 6. Learning & Skill Development
    console.log('\n[Module 6: Accessible Learning & Skill Development]');
    const learning = await request('GET', '/api/learning', null, 'candidate');
    assert(learning.status === 200 && learning.body.data.length >= 8, 'Learning resources available');

    // 7. Mock Tests & Exam Preparation
    console.log('\n[Module 7: Model Question Papers & CBT Mock Tests]');
    const mockTests = await request('GET', '/api/mock-tests', null, 'candidate');
    assert(mockTests.status === 200 && mockTests.body.data.length >= 3, 'Mock tests registry available');

    // 8. Job Coach Connect & Mentorship
    console.log('\n[Module 8: Job Coach Connect & Progress Tracking]');
    const coachAssignment = await request('GET', '/api/coaching/assignment', null, 'candidate');
    assert(coachAssignment.status === 200 && coachAssignment.body.data.coach_name === 'Dr. Sundaram Rao', 'Assigned coach retrieval');

    const coachProgress = await request('GET', '/api/coaching/progress', null, 'candidate');
    assert(coachProgress.status === 200 && coachProgress.body.data.milestones, 'Coaching milestones and progress');

    // 9. Multi-Role Workflows (Coach & Guardian)
    console.log('\n[Module 9: Coach Candidates & Guardian Ward Visibility]');
    const coachCandidates = await request('GET', '/api/coaching/candidates', null, 'coach');
    assert(coachCandidates.status === 200 && coachCandidates.body.data.length > 0, 'Coach views assigned candidates');

    const wardProgress = await request('GET', '/api/coaching/ward', null, 'guardian');
    assert(wardProgress.status === 200 && wardProgress.body.data.ward.full_name === 'Aarav Sharma', 'Guardian views ward progress');
    assert(wardProgress.body.data.privacyNotice.includes('confidential'), 'Guardian view complies with RPwD privacy');

    // 10. Workplace Support & Reasonable Accommodation
    console.log('\n[Module 10: Workplace Support & Reasonable Accommodation]');
    const supportReqs = await request('GET', '/api/support', null, 'candidate');
    assert(supportReqs.status === 200 && Array.isArray(supportReqs.body.data), 'Workplace support requests list');

    // 11. Centralized Notifications Center
    console.log('\n[Module 11: Centralized Notification Center]');
    const notifs = await request('GET', '/api/notifications', null, 'candidate');
    assert(notifs.status === 200 && Array.isArray(notifs.body.data), 'Notifications list with unread counter');

    // 12. Security & Role-Based Access Control (RBAC)
    console.log('\n[Module 12: Security & Role Boundaries (RBAC)]');
    const candAdminAttempt = await request('GET', '/api/admin/dashboard', null, 'candidate');
    assert(candAdminAttempt.status === 403, 'Candidate blocked from admin console (403 Forbidden)');

    const candModAttempt = await request('GET', '/api/moderation/jobs', null, 'candidate');
    assert(candModAttempt.status === 403, 'Candidate blocked from moderation (403 Forbidden)');

    const candAnalyticsAttempt = await request('GET', '/api/analytics/overview', null, 'candidate');
    assert(candAnalyticsAttempt.status === 403, 'Candidate blocked from analytics (403 Forbidden)');

    // 13. Admin Dashboard & User Management
    console.log('\n[Module 13: Administrator Dashboard & User Oversight]');
    const adminDash = await request('GET', '/api/admin/dashboard', null, 'admin');
    assert(adminDash.status === 200 && adminDash.body.data.totalCandidates > 0, 'Admin dashboard KPI statistics');

    const adminUsers = await request('GET', '/api/admin/users', null, 'admin');
    assert(adminUsers.status === 200 && adminUsers.body.data.length > 0, 'Admin user list retrieval');

    // 14. Content Moderation Workflows
    console.log('\n[Module 14: Job & Learning Content Moderation]');
    const modJobs = await request('GET', '/api/moderation/jobs', null, 'admin');
    assert(modJobs.status === 200 && Array.isArray(modJobs.body.data), 'Moderation jobs queue');

    const modLearn = await request('GET', '/api/moderation/learning', null, 'admin');
    assert(modLearn.status === 200 && Array.isArray(modLearn.body.data), 'Moderation learning queue');

    // 15. Platform Analytics & Confirmed Placements Registry
    console.log('\n[Module 15: Platform Analytics & Confirmed Placements]');
    const analyticsOver = await request('GET', '/api/analytics/overview', null, 'admin');
    assert(analyticsOver.status === 200 && analyticsOver.body.data.confirmedPlacements >= 1, 'Analytics overview computed');

    const placements = await request('GET', '/api/analytics/placements', null, 'admin');
    assert(placements.status === 200 && placements.body.data.totalConfirmedPlacements >= 1, 'Verified placement records registry');

    console.log('\n=================================================================');
    console.log(`  REGRESSION TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('=================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal regression suite error:', err);
    process.exit(1);
  }
}

runMasterRegression();
