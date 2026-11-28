import api from './api';

/**
 * Service for Competitive Examination Mock Tests
 */
const mockTestService = {
  /**
   * List active mock tests with optional category filter
   * @param {string} [category]
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getMockTests: async (category) => {
    try {
      const params = category && category !== 'All' ? { category } : {};
      const response = await api.get('/api/mock-tests', { params });
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch mock tests',
      };
    } catch (err) {
      console.warn('mockTestService.getMockTests error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading mock tests',
      };
    }
  },

  /**
   * Get test overview and instructions
   * @param {string} id - Test UUID
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getMockTestById: async (id) => {
    try {
      const response = await api.get(`/api/mock-tests/${id}`);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch test details',
      };
    } catch (err) {
      console.warn('mockTestService.getMockTestById error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading test details',
      };
    }
  },

  /**
   * Start test session: returns questions without answer keys
   * @param {string} id - Test UUID
   * @returns {Promise<{success: boolean, test?: object, questions?: Array<object>, error?: string}>}
   */
  startMockTest: async (id) => {
    try {
      const response = await api.post(`/api/mock-tests/${id}/start`);
      if (response.data && response.data.success) {
        return {
          success: true,
          test: response.data.test,
          questions: response.data.questions || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to start test session',
      };
    } catch (err) {
      console.warn('mockTestService.startMockTest error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error starting test session',
      };
    }
  },

  /**
   * Submit test answers for grading
   * @param {string} id - Test UUID
   * @param {Object} payload - { answers: { [qId]: string }, timeTaken: number }
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  submitMockTest: async (id, payload) => {
    try {
      const response = await api.post(`/api/mock-tests/${id}/submit`, payload);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to grade test submission',
      };
    } catch (err) {
      console.warn('mockTestService.submitMockTest error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error grading test',
      };
    }
  },

  /**
   * Get past test attempts by candidate
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getAttempts: async () => {
    try {
      const response = await api.get('/api/mock-tests/attempts');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch test attempts',
      };
    } catch (err) {
      console.warn('mockTestService.getAttempts error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading attempts',
      };
    }
  },

  /**
   * Get results for a past attempt
   * @param {string} attemptId - Attempt UUID
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getAttemptById: async (attemptId) => {
    try {
      const response = await api.get(`/api/mock-tests/attempts/${attemptId}`);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch attempt details',
      };
    } catch (err) {
      console.warn('mockTestService.getAttemptById error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading attempt',
      };
    }
  },
};

export default mockTestService;
