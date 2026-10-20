import { View, Text, StyleSheet } from 'react-native';

export default function VisitsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Próximas Visitas e Histórico</Text>
      <Text style={styles.description}>
        Aqui serão exibidas suas visitas agendadas, histórico de comparecimento (RF18) e opções de confirmação ou reagendamento (RF19).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  description: { fontSize: 14, color: '#475569', textAlign: 'center' },
});