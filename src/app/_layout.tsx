import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { EventsProvider } from '../context/EventsContext';
import { AuthProvider } from '../context/AuthContext';
import { registerForPushNotificationsAsync } from '../utils/notifications';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // Hide the splash screen as soon as the app is ready
    SplashScreen.hideAsync();

    registerForPushNotificationsAsync();
  }, []);

  return (
    <AuthProvider>
      <EventsProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="auth/login" />
        </Stack>
      </EventsProvider>
    </AuthProvider>
  );
}