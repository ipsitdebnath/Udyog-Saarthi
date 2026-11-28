import api from './api';

/**
 * Service for Job Coach Connect & Mentorship
 * Udyog Saarthi - Day 3 Module D
 */
const coachingService = {
  /**
   * Get active coach assigned to candidate
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getAssignedCoach: async () => {
    try {
      const response = await api.get('/api/coaching/assignment');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch coach assignment',
      };
    } catch (err) {
      console.warn('coachingService.getAssignedCoach error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading coach info',
      };
    }
  },

  /**
   * List coaching requests
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getCoachingRequests: async () => {
    try {
      const response = await api.get('/api/coaching/requests');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch coaching requests',
      };
    } catch (err) {
      console.warn('coachingService.getCoachingRequests error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading coaching requests',
      };
    }
  },

  /**
   * Get single request detail
   * @param {string} id
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getCoachingRequestById: async (id) => {
    try {
      const response = await api.get(`/api/coaching/requests/${id}`);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch coaching request detail',
      };
    } catch (err) {
      console.warn('coachingService.getCoachingRequestById error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading request detail',
      };
    }
  },

  /**
   * Submit new coaching request
   * @param {Object} data - { assistanceTypes, communicationPreference, preferredDate, preferredTime, notes }
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  createCoachingRequest: async (data) => {
    try {
      const response = await api.post('/api/coaching/requests', data);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to submit coaching request',
      };
    } catch (err) {
      console.warn('coachingService.createCoachingRequest error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error submitting request',
      };
    }
  },

  /**
   * Update request status or add notes
   * @param {string} id
   * @param {Object} data - { status, coachResponse }
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  updateCoachingRequest: async (id, data) => {
    try {
      const response = await api.patch(`/api/coaching/requests/${id}`, data);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to update coaching request',
      };
    } catch (err) {
      console.warn('coachingService.updateCoachingRequest error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error updating request',
      };
    }
  },
};

export default coachingService;
