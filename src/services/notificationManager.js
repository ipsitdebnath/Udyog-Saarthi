import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification behavior when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

let activeScreenRoute = null;

export const notificationManager = {
  /**
   * Set active screen route to prevent redundant alerts when user is already viewing content
   * @param {string} route
   */
  setActiveRoute: (route) => {
    activeScreenRoute = route;
  },

  /**
   * Request notification permissions with clear explanation
   * @returns {Promise<boolean>}
   */
  requestPermissions: async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('Notification permissions not granted');
        return false;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Udyog Saarthi Alerts',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#2457A6',
        });
      }

      return true;
    } catch (err) {
      console.warn('Error requesting notification permissions:', err);
      return false;
    }
  },

  /**
   * Schedule a local notification (e.g. deadline or exam alert)
   * Avoids redundant alerts if user is already on the target screen
   * @param {Object} options - { title, body, actionRoute, seconds, data }
   * @returns {Promise<string|null>} notificationId
   */
  scheduleNotification: async ({ title, body, actionRoute = null, seconds = 1, data = {} }) => {
    try {
      // Avoid redundant alert if user is already on the destination screen
      if (actionRoute && activeScreenRoute === actionRoute) {
        console.log(`[NotificationManager] User is already viewing ${actionRoute}. Suppressing redundant alert.`);
        return null;
      }

      const hasPermission = await notificationManager.requestPermissions();
      if (!hasPermission) return null;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: title || 'Udyog Saarthi Alert',
          body: body || 'You have a new update regarding your recruitment status.',
          data: {
            ...data,
            action_route: actionRoute,
            timestamp: new Date().toISOString(),
          },
          sound: true,
        },
        trigger: seconds > 0 ? { seconds } : null,
      });

      return id;
    } catch (err) {
      console.warn('Failed to schedule local notification:', err);
      return null;
    }
  },
};

export default notificationManager;
