import { Stack } from 'expo-router';
import { EventsProvider } from '../context/EventsContext';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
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
