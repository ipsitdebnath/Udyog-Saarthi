import api from './api';

/**
 * Service for Platform Analytics & Placement Insights
 * Udyog Saarthi - Day 4 Module 3
 */
const analyticsService = {
  /**
   * Get high-level platform KPI overview
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getOverview: async () => {
    try {
      const response = await api.get('/api/analytics/overview');
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to fetch overview' };
    } catch (err) {
      console.warn('analyticsService.getOverview error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading platform overview',
      };
    }
  },

  /**
   * Get employment and application pipeline metrics
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getEmploymentAnalytics: async () => {
    try {
      const response = await api.get('/api/analytics/employment');
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to fetch employment metrics' };
    } catch (err) {
      console.warn('analyticsService.getEmploymentAnalytics error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading employment analytics',
      };
    }
  },

  /**
   * Get learning and examination performance stats
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getLearningAnalytics: async () => {
    try {
      const response = await api.get('/api/analytics/learning');
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to fetch learning metrics' };
    } catch (err) {
      console.warn('analyticsService.getLearningAnalytics error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading learning analytics',
      };
    }
  },

  /**
   * Get coaching sessions and progress metrics
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getCoachingAnalytics: async () => {
    try {
      const response = await api.get('/api/analytics/coaching');
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to fetch coaching metrics' };
    } catch (err) {
      console.warn('analyticsService.getCoachingAnalytics error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading coaching analytics',
      };
    }
  },

  /**
   * Get confirmed placement records and accommodation insights
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  getPlacementInsights: async () => {
    try {
      const response = await api.get('/api/analytics/placements');
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to fetch placement insights' };
    } catch (err) {
      console.warn('analyticsService.getPlacementInsights error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading placement insights',
      };
    }
  },

  /**
   * Record a new verified placement (Admin only)
   * @param {Object} payload
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  recordPlacement: async (payload) => {
    try {
      const response = await api.post('/api/analytics/placements', payload);
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to record placement' };
    } catch (err) {
      console.warn('analyticsService.recordPlacement error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error recording placement',
      };
    }
  },
};

export default analyticsService;
