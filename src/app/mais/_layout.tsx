import { Stack } from 'expo-router';
import { AuthRequired } from '../../components/AuthRequired';

export default function MaisLayout() {
  return (
    <AuthRequired>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthRequired>
  );
}
