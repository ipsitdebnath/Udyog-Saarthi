const express = require('express');
const router = express.Router();
const moderationController = require('../controllers/moderationController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

/**
 * Content Moderation Routes
 * Restricted strictly for administrators
 */
router.use(authenticate, authorize('administrator'));

// 1. Job Opportunities Moderation
router.get('/jobs', moderationController.getJobs);
router.post('/jobs', moderationController.createJob);
router.patch('/jobs/:id', moderationController.updateJob);

// 2. Learning Content Moderation
router.get('/learning', moderationController.getLearningResources);
router.post('/learning', moderationController.createLearningResource);
router.patch('/learning/:id', moderationController.updateLearningResource);

// 3. Mock Test Moderation
router.get('/mock-tests', moderationController.getMockTests);
router.post('/mock-tests', moderationController.createMockTest);
router.post('/mock-tests/:id/questions', moderationController.addMockQuestion);
router.patch('/mock-tests/:id', moderationController.updateMockTest);

module.exports = router;
