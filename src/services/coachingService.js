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

  /**
   * Get candidate coaching progress metrics and milestones
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getCoachingProgress: async () => {
    try {
      const response = await api.get('/api/coaching/progress');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch coaching progress',
      };
    } catch (err) {
      console.warn('coachingService.getCoachingProgress error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading coaching progress',
      };
    }
  },

  /**
   * List coaching sessions
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getCoachingSessions: async () => {
    try {
      const response = await api.get('/api/coaching/sessions');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch coaching sessions',
      };
    } catch (err) {
      console.warn('coachingService.getCoachingSessions error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading coaching sessions',
      };
    }
  },

  /**
   * Get single session detail
   * @param {string} id
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getCoachingSessionById: async (id) => {
    try {
      const response = await api.get(`/api/coaching/sessions/${id}`);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch session detail',
      };
    } catch (err) {
      console.warn('coachingService.getCoachingSessionById error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading session detail',
      };
    }
  },

  /**
   * Log a new session
   * @param {Object} payload
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  createCoachingSession: async (payload) => {
    try {
      const response = await api.post('/api/coaching/sessions', payload);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to log coaching session',
      };
    } catch (err) {
      console.warn('coachingService.createCoachingSession error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error creating coaching session',
      };
    }
  },

  /**
   * List candidates assigned to coach
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getCoachCandidates: async () => {
    try {
      const response = await api.get('/api/coaching/candidates');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch coach candidates',
      };
    } catch (err) {
      console.warn('coachingService.getCoachCandidates error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading coach candidates',
      };
    }
  },

  /**
   * Get ward progress overview for parent / guardian
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getWardProgress: async () => {
    try {
      const response = await api.get('/api/coaching/ward');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch ward progress',
      };
    } catch (err) {
      console.warn('coachingService.getWardProgress error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading ward progress',
      };
    }
  },
};

export default coachingService;
