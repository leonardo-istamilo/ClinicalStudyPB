import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const router = useRouter();

  const handleLogin = () => {
    // Na integração futura com a API (RF02), validaremos o JWT aqui
    router.replace('/(participant)/studies');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ClinicalStudyPB</Text>
      <Text style={styles.subtitle}>Portal do Participante</Text>

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleLogin}
        testID="login-button"
      >
        <Text style={styles.buttonText}>Entrar no Aplicativo</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#475569',
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});