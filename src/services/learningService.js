import api from './api';

/**
 * Service for Saarthi Learning and Skill Development
 */
const learningService = {
  /**
   * Get learning lessons with optional category or search filters
   * @param {Object} params - { category, search }
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getResources: async (params = {}) => {
    try {
      const response = await api.get('/api/learning/resources', { params });
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch learning resources',
      };
    } catch (err) {
      console.warn('learningService.getResources error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading learning resources',
      };
    }
  },

  /**
   * Get specific lesson details by ID
   * @param {string} id - Resource UUID
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getResourceById: async (id) => {
    try {
      const response = await api.get(`/api/learning/resources/${id}`);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch lesson details',
      };
    } catch (err) {
      console.warn('learningService.getResourceById error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading lesson',
      };
    }
  },

  /**
   * Mark a lesson as completed
   * @param {string} id - Resource UUID
   * @returns {Promise<{success: boolean, message?: string, error?: string}>}
   */
  markCompleted: async (id) => {
    try {
      const response = await api.post(`/api/learning/resources/${id}/complete`);
      if (response.data && response.data.success) {
        return {
          success: true,
          message: response.data.message,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to mark lesson completed',
      };
    } catch (err) {
      console.warn('learningService.markCompleted error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error updating lesson progress',
      };
    }
  },

  /**
   * Get candidate overall learning progress and category breakdown
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getProgress: async () => {
    try {
      const response = await api.get('/api/learning/progress');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch progress metrics',
      };
    } catch (err) {
      console.warn('learningService.getProgress error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading learning progress',
      };
    }
  },
};

export default learningService;
