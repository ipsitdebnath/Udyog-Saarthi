const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

/**
 * Administrator Routes
 * Protected strictly for users with 'administrator' role
 */

// All routes require authentication & administrator role
router.use(authenticate, authorize('administrator'));

// 1. Dashboard metrics overview
router.get('/dashboard', adminController.getDashboardOverview);

// 2. User management
router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.patch('/users/:id/role', adminController.updateUserRole);

// 3. Coach management
router.get('/coaches', adminController.getCoaches);
router.post('/coaches/assign', adminController.assignCoach);

// 4. Candidate management
router.get('/candidates', adminController.getCandidates);

module.exports = router;
