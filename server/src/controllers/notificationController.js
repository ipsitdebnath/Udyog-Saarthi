const { devStore } = require('../config/database');

/**
 * Centralized Notification Controller
 * Udyog Saarthi - Day 4 Module 4
 */

// Helper to safely get map values
const getStoreArray = (mapName) => {
  if (devStore[mapName] && typeof devStore[mapName].values === 'function') {
    return Array.from(devStore[mapName].values());
  }
  return [];
};

// 1. Get notifications for the authenticated user
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, unread_only } = req.query;

    let notifications = getStoreArray('notifications').filter(
      (n) => n.user_id === userId || n.user_id === 'all'
    );

    // Apply type filter
    if (type && type !== 'all') {
      notifications = notifications.filter((n) => n.type === type);
    }

    // Apply unread filter
    if (unread_only === 'true' || unread_only === true) {
      notifications = notifications.filter((n) => !n.is_read);
    }

    // Sort newest first
    notifications.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const unreadCount = getStoreArray('notifications').filter(
      (n) => (n.user_id === userId || n.user_id === 'all') && !n.is_read
    ).length;

    return res.json({
      success: true,
      unreadCount,
      data: notifications,
    });
  } catch (err) {
    console.error('Error fetching notifications:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve notifications' });
  }
};

// 2. Mark a single notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = devStore.notifications.get(id);

    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    // Verify ownership
    if (notification.user_id !== req.user.id && notification.user_id !== 'all' && req.user.role !== 'administrator') {
      return res.status(403).json({ success: false, error: 'Unauthorized to update this notification' });
    }

    notification.is_read = true;
    notification.updated_at = new Date().toISOString();
    devStore.notifications.set(id, notification);

    return res.json({
      success: true,
      message: 'Notification marked as read',
      data: notification,
    });
  } catch (err) {
    console.error('Error updating notification:', err);
    return res.status(500).json({ success: false, error: 'Failed to update notification' });
  }
};

// 3. Mark all notifications as read for current user
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    let count = 0;

    for (const [id, notif] of devStore.notifications.entries()) {
      if ((notif.user_id === userId || notif.user_id === 'all') && !notif.is_read) {
        notif.is_read = true;
        notif.updated_at = new Date().toISOString();
        devStore.notifications.set(id, notif);
        count++;
      }
    }

    return res.json({
      success: true,
      message: `${count} notifications marked as read`,
      updatedCount: count,
    });
  } catch (err) {
    console.error('Error marking all notifications as read:', err);
    return res.status(500).json({ success: false, error: 'Failed to mark notifications as read' });
  }
};

// 4. Create / trigger a notification
const createNotification = async (req, res) => {
  try {
    const { user_id, title, message, type, related_id, action_route } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, error: 'title and message are required' });
    }

    const id = `notif-${Date.now()}`;
    const newNotif = {
      id,
      user_id: user_id || req.user.id,
      title,
      message,
      type: type || 'system',
      related_id: related_id || null,
      action_route: action_route || null,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    devStore.notifications.set(id, newNotif);

    return res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: newNotif,
    });
  } catch (err) {
    console.error('Error creating notification:', err);
    return res.status(500).json({ success: false, error: 'Failed to create notification' });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  createNotification,
};
