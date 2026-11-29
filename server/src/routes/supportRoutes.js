const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');
const authenticate = require('../middleware/authenticate');

/**
 * Workplace Support & Reasonable Accommodations Routes
 * Section 20 of RPwD Act 2016
 */

// 1. List user's accommodation requests
router.get('/', authenticate, supportController.getSupportRequests);
router.get('/requests', authenticate, supportController.getSupportRequests);

// 2. Get single request detail
router.get('/requests/:id', authenticate, supportController.getSupportRequestById);

// 3. Submit new accommodation request
router.post('/requests', authenticate, supportController.createSupportRequest);

// 4. Update request status or resolution notes
router.patch('/requests/:id', authenticate, supportController.updateSupportRequest);

module.exports = router;
