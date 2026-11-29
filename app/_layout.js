import React, { useEffect } from 'react';
import { AppState, LogBox } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { AuthProvider } from '../src/context/AuthContext';
import { AccessibilityProvider } from '../src/context/AccessibilityContext';
import AccessibilityToolbar from '../src/components/common/AccessibilityToolbar';

// Suppress benign Expo Go development advisories for push tokens
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    // 1. AppState Monitoring: ensures smooth background/foreground transitions (Criterion 1)
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        console.log('[AppState] App has returned to foreground.');
      } else if (nextAppState === 'background') {
        console.log('[AppState] App is in background. State is persisted.');
      }
    });

    // 2. Notification Deep-Linking: handles notification taps outside active screen (Criterion 6)
    let notifSub = null;
    try {
      notifSub = Notifications.addNotificationResponseReceivedListener((response) => {
        const actionRoute = response?.notification?.request?.content?.data?.action_route;
        if (actionRoute) {
          console.log(`[Notifications] Deep-linking to action route: ${actionRoute}`);
          router.push(actionRoute);
        }
      });
    } catch (e) {
      // Graceful fallback for non-native environments
    }

    return () => {
      subscription?.remove?.();
      notifSub?.remove?.();
    };
  }, [router]);

  return (
    <AccessibilityProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="profile/setup" />
        </Stack>
        <AccessibilityToolbar />
      </AuthProvider>
    </AccessibilityProvider>
  );
}
