const express = require('express');
const router = express.Router();
const learningController = require('../controllers/learningController');
const authenticate = require('../middleware/authenticate');

/**
 * Saarthi Learning Routes
 */

// GET /api/learning or /api/learning/resources - List learning lessons
router.get('/', authenticate, learningController.getResources);
router.get('/resources', authenticate, learningController.getResources);

// GET /api/learning/progress - Overall completion metrics
router.get('/progress', authenticate, learningController.getProgress);

// GET /api/learning/resources/:id - Get specific lesson
router.get('/resources/:id', authenticate, learningController.getResourceById);

// POST /api/learning/resources/:id/complete - Mark lesson completed
router.post('/resources/:id/complete', authenticate, learningController.markCompleted);

module.exports = router;
