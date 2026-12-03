
import { Stack } from 'expo-router';
import { AuthProvider } from '../auth/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />

        <Stack.Screen name="(participant)" />
      </Stack>
    </AuthProvider>
  );
}
