import { Tabs } from 'expo-router';

export default function ParticipantLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#2563EB' }}>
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