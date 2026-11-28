const { isConfigured, supabase, devStore } = require('../config/database');
const { generateAssistantReply } = require('../services/assistantService');
const crypto = require('crypto');

// In-memory conversation history store per user
if (!devStore.assistantHistory) {
  devStore.assistantHistory = new Map();
}

/**
 * Assistant Controller
 * Handles career guidance, job assistance, and accessible chat interactions
 */
const assistantController = {
  /**
   * POST /api/assistant/chat
   * Send a question to Saarthi AI and receive guidance
   */
  async chat(req, res, next) {
    try {
      const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
      const { message } = req.body;

      if (!message || typeof message !== 'string' || message.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'Please provide a valid question or message.',
        });
      }

      // 1. Fetch Candidate Profile
      let candidateProfile = {};
      if (isConfigured && supabase) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();
        if (profile) candidateProfile = profile;
      } else {
        candidateProfile =
          (devStore.candidateProfiles && devStore.candidateProfiles.get(userId)) ||
          (devStore.profiles && devStore.profiles.get(userId)) ||
          {};
      }

      // 2. Fetch Active Jobs Context
      let availableJobs = [];
      if (isConfigured && supabase) {
        const { data: jobs } = await supabase.from('jobs').select('*').limit(6);
        if (jobs) availableJobs = jobs;
      } else {
        availableJobs = Array.from(devStore.jobs.values()).slice(0, 6);
      }

      // 3. Retrieve User Conversation History
      let history = devStore.assistantHistory.get(userId) || [];

      // 4. Generate AI Reply
      const result = await generateAssistantReply(message.trim(), {
        candidateProfile,
        availableJobs,
        conversationHistory: history,
      });

      // 5. Append to History (bounded to last 20 messages for privacy and memory)
      const userMsg = {
        id: crypto.randomUUID(),
        role: 'user',
        content: message.trim(),
        timestamp: new Date().toISOString(),
      };

      const assistantMsg = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.reply,
        suggestedActions: result.suggestedActions || [],
        timestamp: new Date().toISOString(),
      };

      history.push(userMsg, assistantMsg);
      if (history.length > 20) {
        history = history.slice(-20);
      }
      devStore.assistantHistory.set(userId, history);

      return res.json({
        success: true,
        reply: result.reply,
        suggestedActions: result.suggestedActions || [],
      });
    } catch (err) {
      console.error('[AssistantController] chat error:', err);
      next(err);
    }
  },

  /**
   * GET /api/assistant/history
   * Retrieve conversation history for current candidate
   */
  async getHistory(req, res, next) {
    try {
      const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
      const history = devStore.assistantHistory.get(userId) || [];

      return res.json({
        success: true,
        count: history.length,
        data: history,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/assistant/history
   * Clear conversation history
   */
  async clearHistory(req, res, next) {
    try {
      const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
      devStore.assistantHistory.set(userId, []);

      return res.json({
        success: true,
        message: 'Conversation history cleared successfully.',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = assistantController;
