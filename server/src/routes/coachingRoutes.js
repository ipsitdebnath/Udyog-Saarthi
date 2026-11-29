const express = require('express');
const router = express.Router();
const coachingController = require('../controllers/coachingController');
const authenticate = require('../middleware/authenticate');

/**
 * Job Coach Connect & Mentorship Routes
 */

// 1. Get assigned job coach details
router.get('/assignment', authenticate, coachingController.getAssignedCoach);

// 2. List coaching requests
router.get('/requests', authenticate, coachingController.getCoachingRequests);

// 3. Get single coaching request details
router.get('/requests/:id', authenticate, coachingController.getCoachingRequestById);

// 4. Submit new coaching request
router.post('/requests', authenticate, coachingController.createCoachingRequest);

// 5. Update coaching request status or response
router.patch('/requests/:id', authenticate, coachingController.updateCoachingRequest);

// 6. Coaching Progress & Milestones overview
router.get('/progress', authenticate, coachingController.getCoachingProgress);

// 7. List coaching sessions
router.get('/sessions', authenticate, coachingController.getCoachingSessions);

// 8. Get single session detail
router.get('/sessions/:id', authenticate, coachingController.getCoachingSessionById);

// 9. Log new coaching session
router.post('/sessions', authenticate, coachingController.createCoachingSession);

// 10. List coach's assigned candidates
router.get('/candidates', authenticate, coachingController.getCoachCandidates);

// 11. Ward progress for parent / guardian
router.get('/ward', authenticate, coachingController.getWardProgress);

module.exports = router;
