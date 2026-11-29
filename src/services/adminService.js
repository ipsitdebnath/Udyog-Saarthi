import api from './api';

/**
 * Service for Administrator Operations & Role Management
 * Udyog Saarthi - Day 4 Module 2
 */
const adminService = {
  /**
   * Get administrative platform overview KPI statistics
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getDashboardOverview: async () => {
    try {
      const response = await api.get('/api/admin/dashboard');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch admin dashboard',
      };
    } catch (err) {
      console.warn('adminService.getDashboardOverview error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading dashboard statistics',
      };
    }
  },

  /**
   * List registered users with optional filters
   * @param {Object} [params] - { role, search, status }
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getUsers: async (params = {}) => {
    try {
      const response = await api.get('/api/admin/users', { params });
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch users list',
      };
    } catch (err) {
      console.warn('adminService.getUsers error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading users',
      };
    }
  },

  /**
   * Activate or deactivate a user account
   * @param {string} id
   * @param {boolean} isActive
   * @returns {Promise<{success: boolean, message?: string, error?: string}>}
   */
  updateUserStatus: async (id, isActive) => {
    try {
      const response = await api.patch(`/api/admin/users/${id}/status`, { isActive });
      if (response.data && response.data.success) {
        return {
          success: true,
          message: response.data.message,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to update user status',
      };
    } catch (err) {
      console.warn('adminService.updateUserStatus error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error updating status',
      };
    }
  },

  /**
   * Change user role (e.g. promote to coach or administrator)
   * @param {string} id
   * @param {string} role
   * @returns {Promise<{success: boolean, message?: string, error?: string}>}
   */
  updateUserRole: async (id, role) => {
    try {
      const response = await api.patch(`/api/admin/users/${id}/role`, { role });
      if (response.data && response.data.success) {
        return {
          success: true,
          message: response.data.message,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to update role',
      };
    } catch (err) {
      console.warn('adminService.updateUserRole error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error updating role',
      };
    }
  },

  /**
   * List coaches with specialization, languages, and assigned workload
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getCoaches: async () => {
    try {
      const response = await api.get('/api/admin/coaches');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch coaches',
      };
    } catch (err) {
      console.warn('adminService.getCoaches error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading coaches',
      };
    }
  },

  /**
   * Assign or reassign coach to candidate
   * @param {string} candidateId
   * @param {string} coachId
   * @returns {Promise<{success: boolean, message?: string, error?: string}>}
   */
  assignCoach: async (candidateId, coachId) => {
    try {
      const response = await api.post('/api/admin/coaches/assign', { candidateId, coachId });
      if (response.data && response.data.success) {
        return {
          success: true,
          message: response.data.message,
          data: response.data.data,
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to assign coach',
      };
    } catch (err) {
      console.warn('adminService.assignCoach error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error assigning coach',
      };
    }
  },

  /**
   * Get administrative overview of candidates
   * @returns {Promise<{success: boolean, data?: Array<object>, error?: string}>}
   */
  getCandidates: async () => {
    try {
      const response = await api.get('/api/admin/candidates');
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
        };
      }
      return {
        success: false,
        error: response.data?.error || 'Failed to fetch candidates overview',
      };
    } catch (err) {
      console.warn('adminService.getCandidates error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading candidates',
      };
    }
  },
};

export default adminService;
