import api from './api';

/**
 * Service for Centralized Notifications & Reminders
 * Udyog Saarthi - Day 4 Module 4
 */
const notificationService = {
  /**
   * Get notifications for the authenticated user
   * @param {Object} [params] - { type, unread_only }
   * @returns {Promise<{success: boolean, unreadCount?: number, data?: Array<object>, error?: string}>}
   */
  getNotifications: async (params = {}) => {
    try {
      const response = await api.get('/api/notifications', { params });
      if (response.data && response.data.success) {
        return {
          success: true,
          unreadCount: response.data.unreadCount || 0,
          data: response.data.data || [],
        };
      }
      return { success: false, error: response.data?.error || 'Failed to fetch notifications' };
    } catch (err) {
      console.warn('notificationService.getNotifications error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error loading notifications',
      };
    }
  },

  /**
   * Mark a single notification as read
   * @param {string} id
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  markAsRead: async (id) => {
    try {
      const response = await api.patch(`/api/notifications/${id}/read`);
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to mark as read' };
    } catch (err) {
      console.warn('notificationService.markAsRead error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error updating notification',
      };
    }
  },

  /**
   * Mark all notifications as read for current user
   * @returns {Promise<{success: boolean, updatedCount?: number, error?: string}>}
   */
  markAllAsRead: async () => {
    try {
      const response = await api.post('/api/notifications/read-all');
      if (response.data && response.data.success) {
        return { success: true, updatedCount: response.data.updatedCount };
      }
      return { success: false, error: response.data?.error || 'Failed to mark all as read' };
    } catch (err) {
      console.warn('notificationService.markAllAsRead error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error updating notifications',
      };
    }
  },

  /**
   * Create a notification (system / alert)
   * @param {Object} payload
   * @returns {Promise<{success: boolean, data?: object, error?: string}>}
   */
  createNotification: async (payload) => {
    try {
      const response = await api.post('/api/notifications', payload);
      if (response.data && response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Failed to create notification' };
    } catch (err) {
      console.warn('notificationService.createNotification error:', err.response?.data || err.message);
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Error creating notification',
      };
    }
  },
};

export default notificationService;
