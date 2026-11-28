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

module.exports = router;
