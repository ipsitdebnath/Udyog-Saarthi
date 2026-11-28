import api from './api';

/**
 * Service for Saarthi AI Career Assistant
 */
const assistantService = {
  /**
   * Send a query or question to Saarthi AI
   * @param {string} message - User's query
   * @returns {Promise<{success: boolean, reply?: string, suggestedActions?: string[], error?: string}>}
   */
  sendMessage: async (message) => {
    try {
      const response = await api.post('/api/assistant/chat', { message });
      if (response.data && response.data.success) {
        return {
          success: true,
          reply: response.data.reply,
          suggestedActions: response.data.suggestedActions || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to get response from Saarthi AI',
      };
    } catch (err) {
      console.warn('assistantService.sendMessage error:', err.response?.data || err.message);
      return {
        success: false,
        error:
          err.response?.data?.error ||
          err.message ||
          'Network error connecting to Saarthi AI service',
      };
    }
  },

  /**
   * Get past conversation history
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getHistory: async () => {
    try {
      const response = await api.get('/api/assistant/history');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch conversation history',
      };
    } catch (err) {
      console.warn('assistantService.getHistory error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading history',
      };
    }
  },

  /**
   * Clear current conversation history
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  clearHistory: async () => {
    try {
      const response = await api.delete('/api/assistant/history');
      if (response.data && response.data.success) {
        return { success: true };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to clear conversation history',
      };
    } catch (err) {
      console.warn('assistantService.clearHistory error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error clearing history',
      };
    }
  },
};

export default assistantService;
