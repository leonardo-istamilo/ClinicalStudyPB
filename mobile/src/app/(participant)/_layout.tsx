
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { ParticipantRouteGuard } from '../../auth/ParticipantRouteGuard';
import { theme } from '../../theme';

export default function ParticipantLayout() {
  return (
    <ParticipantRouteGuard>
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.teal,
          },
          headerTintColor: theme.white,
          headerTitleStyle: {
            fontWeight: '700',
          },
          headerTitleAlign: 'center',
          tabBarActiveTintColor: theme.teal,
          tabBarInactiveTintColor: theme.muted,
          tabBarStyle: {
            backgroundColor: theme.white,
            borderTopColor: theme.border,
          },
        }}
      >
        <Tabs.Screen
          name="studies"
          options={{
            title: 'Meus Estudos',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name="flask-outline" color={focused ? theme.teal : theme.muted} size={size} />
            ),
          }}
        />

        <Tabs.Screen
          name="visits"
          options={{
            title: 'Minhas Visitas',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name="calendar-outline" color={focused ? theme.teal : theme.muted} size={size} />
            ),
          }}
        />
      </Tabs>
    </ParticipantRouteGuard>
  );
}
