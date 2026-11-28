import api from './api';

/**
 * Service for Workplace Support & Reasonable Accommodations
 * Under Section 20 of RPwD Act 2016
 * Udyog Saarthi - Day 3 Module F
 */
const supportService = {
  /**
   * List candidate's workplace accommodation requests
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getSupportRequests: async () => {
    try {
      const response = await api.get('/api/support/requests');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch accommodation requests',
      };
    } catch (err) {
      console.warn('supportService.getSupportRequests error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading accommodation requests',
      };
    }
  },

  /**
   * Get single accommodation request detail
   * @param {string} id
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getSupportRequestById: async (id) => {
    try {
      const response = await api.get(`/api/support/requests/${id}`);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch accommodation request detail',
      };
    } catch (err) {
      console.warn('supportService.getSupportRequestById error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading accommodation detail',
      };
    }
  },

  /**
   * Submit new accommodation request
   * @param {Object} data - { jobId, jobTitle, employerName, category, title, description, justification }
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  createSupportRequest: async (data) => {
    try {
      const response = await api.post('/api/support/requests', data);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to submit accommodation request',
      };
    } catch (err) {
      console.warn('supportService.createSupportRequest error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error submitting request',
      };
    }
  },

  /**
   * Update request status or add resolution notes
   * @param {string} id
   * @param {Object} data - { status, resolutionNotes }
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  updateSupportRequest: async (id, data) => {
    try {
      const response = await api.patch(`/api/support/requests/${id}`, data);
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to update accommodation request',
      };
    } catch (err) {
      console.warn('supportService.updateSupportRequest error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error updating request',
      };
    }
  },
};

export default supportService;
