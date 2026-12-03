import { Stack } from 'expo-router';
import { EventsProvider } from '../context/EventsContext';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../ThemeContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <EventsProvider>
        <ThemeProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="auth/login" />
          </Stack>
        </ThemeProvider>
      </EventsProvider>
    </AuthProvider>
  );
}