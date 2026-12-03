import { useEffect, type PropsWithChildren } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useAuth } from './AuthContext';
import { theme } from '../theme';

export function ParticipantRouteGuard({ children }: PropsWithChildren) {
  const router = useRouter();
  const { session, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && (!session || session.user.role !== 'PARTICIPANTE')) {
      router.replace('/');
    }
  }, [isLoading, router, session]);

  if (isLoading) {
    return (
      <View
        testID="session-loading"
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
      >
        <ActivityIndicator color={theme.teal} />
      </View>
    );
  }

  if (!session || session.user.role !== 'PARTICIPANTE') {
    return null;
  }

  return children;
}
