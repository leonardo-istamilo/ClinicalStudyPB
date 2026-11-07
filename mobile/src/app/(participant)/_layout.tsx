
import { Tabs } from 'expo-router';
import { theme } from '../../theme';

export default function ParticipantLayout() {
  return (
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
        }}
      />

      <Tabs.Screen
        name="visits"
        options={{
          title: 'Minhas Visitas',
        }}
      />
    </Tabs>
  );
}
