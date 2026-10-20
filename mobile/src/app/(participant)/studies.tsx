import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function StudiesScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Estudos Clínicos Vinculados</Text>
      <Text style={styles.description}>
        Aqui serão listados os estudos em que você está incluído (RF17) e a opção de solicitar retirada voluntária (RF20).
      </Text>

      <TouchableOpacity style={styles.logoutButton} onPress={() => router.replace('/')}>
        <Text style={styles.logoutText}>Sair da Conta (RF02)</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  description: { fontSize: 14, color: '#475569', textAlign: 'center', marginBottom: 24 },
  logoutButton: { backgroundColor: '#EF4444', padding: 12, borderRadius: 8 },
  logoutText: { color: '#FFFFFF', fontWeight: '600' },
});