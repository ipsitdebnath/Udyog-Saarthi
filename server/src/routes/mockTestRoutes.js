const express = require('express');
const router = express.Router();
const mockTestController = require('../controllers/mockTestController');
const authenticate = require('../middleware/authenticate');

/**
 * Competitive Mock Test Routes
 */

// 1. List active mock tests
router.get('/', authenticate, mockTestController.getMockTests);

// 2. Candidate test attempts history
router.get('/attempts', authenticate, mockTestController.getAttempts);

// 3. Past attempt detailed review
router.get('/attempts/:attemptId', authenticate, mockTestController.getAttemptById);

// 4. Test instructions and details
router.get('/:id', authenticate, mockTestController.getMockTestById);

// 5. Start test session (returns questions without answers)
router.post('/:id/start', authenticate, mockTestController.startMockTest);

// 6. Submit test answers for backend grading
router.post('/:id/submit', authenticate, mockTestController.submitMockTest);

module.exports = router;
