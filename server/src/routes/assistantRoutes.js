const express = require('express');
const router = express.Router();
const assistantController = require('../controllers/assistantController');
const authenticate = require('../middleware/authenticate');

/**
 * Saarthi AI Career Assistant Routes
 */

// POST /api/assistant/chat - send question and get response
router.post('/chat', authenticate, assistantController.chat);

// GET /api/assistant/history - fetch conversation history
router.get('/history', authenticate, assistantController.getHistory);

// DELETE /api/assistant/history - clear conversation history
router.delete('/history', authenticate, assistantController.clearHistory);

module.exports = router;
