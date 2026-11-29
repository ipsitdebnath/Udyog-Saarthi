import api from './api';

/**
 * Service for Content Moderation & Verification
 * Udyog Saarthi - Day 4 Module 3
 */
const moderationService = {
  // Job Moderation
  getJobs: async (params = {}) => {
    try {
      const response = await api.get('/api/moderation/jobs', { params });
      return { success: true, data: response.data?.data || [] };
    } catch (err) {
      console.warn('moderationService.getJobs error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  createJob: async (payload) => {
    try {
      const response = await api.post('/api/moderation/jobs', payload);
      return { success: true, data: response.data?.data, message: response.data?.message };
    } catch (err) {
      console.warn('moderationService.createJob error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  updateJob: async (id, updates) => {
    try {
      const response = await api.patch(`/api/moderation/jobs/${id}`, updates);
      return { success: true, data: response.data?.data, message: response.data?.message };
    } catch (err) {
      console.warn('moderationService.updateJob error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  // Learning Moderation
  getLearningResources: async () => {
    try {
      const response = await api.get('/api/moderation/learning');
      return { success: true, data: response.data?.data || [] };
    } catch (err) {
      console.warn('moderationService.getLearningResources error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  createLearningResource: async (payload) => {
    try {
      const response = await api.post('/api/moderation/learning', payload);
      return { success: true, data: response.data?.data, message: response.data?.message };
    } catch (err) {
      console.warn('moderationService.createLearningResource error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  updateLearningResource: async (id, updates) => {
    try {
      const response = await api.patch(`/api/moderation/learning/${id}`, updates);
      return { success: true, data: response.data?.data, message: response.data?.message };
    } catch (err) {
      console.warn('moderationService.updateLearningResource error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  // Mock Test Moderation
  getMockTests: async () => {
    try {
      const response = await api.get('/api/moderation/mock-tests');
      return { success: true, data: response.data?.data || [] };
    } catch (err) {
      console.warn('moderationService.getMockTests error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  createMockTest: async (payload) => {
    try {
      const response = await api.post('/api/moderation/mock-tests', payload);
      return { success: true, data: response.data?.data, message: response.data?.message };
    } catch (err) {
      console.warn('moderationService.createMockTest error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  addMockQuestion: async (id, payload) => {
    try {
      const response = await api.post(`/api/moderation/mock-tests/${id}/questions`, payload);
      return { success: true, data: response.data?.data, message: response.data?.message };
    } catch (err) {
      console.warn('moderationService.addMockQuestion error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },

  updateMockTest: async (id, updates) => {
    try {
      const response = await api.patch(`/api/moderation/mock-tests/${id}`, updates);
      return { success: true, data: response.data?.data, message: response.data?.message };
    } catch (err) {
      console.warn('moderationService.updateMockTest error:', err.response?.data || err.message);
      return { success: false, error: err.response?.data?.error || err.message };
    }
  },
};

export default moderationService;
