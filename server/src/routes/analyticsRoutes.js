const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

// All analytics routes require authentication and administrator privilege
router.use(authenticate, authorize('administrator'));

router.get('/overview', analyticsController.getOverview);
router.get('/employment', analyticsController.getEmploymentAnalytics);
router.get('/learning', analyticsController.getLearningAnalytics);
router.get('/coaching', analyticsController.getCoachingAnalytics);
router.get('/placements', analyticsController.getPlacementInsights);
router.post('/placements', analyticsController.recordPlacement);

module.exports = router;
