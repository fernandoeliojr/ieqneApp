import { Stack } from 'expo-router';
import { AuthRequired } from '../../components/AuthRequired';

export default function GruposLayout() {
  return (
    <AuthRequired>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthRequired>
  );
}
