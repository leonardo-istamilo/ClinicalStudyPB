
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { theme } from '../../theme';

export default function StudiesScreen() {
  const router = useRouter();

  const handleLogout = () => {
    // Temporário: logout real será implementado
    // na task de gerenciamento de sessão.
    router.replace('/');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.description}>
        Selecione um estudo para ver detalhes e consultas:
      </Text>

      <View style={styles.placeholder}>
        <Text style={styles.placeholderTitle}>
          Meus Estudos
        </Text>

        <Text style={styles.placeholderText}>
          Seus estudos clínicos vinculados
          aparecerão aqui.
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        style={styles.logoutButton}
        accessibilityRole="button"
      >
        <Text style={styles.logoutText}>
          Sair da conta
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.white,
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  description: {
    fontSize: 12,
    color: theme.muted,
    marginBottom: 16,
  },
  placeholder: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    backgroundColor: theme.white,
    padding: 20,
    alignItems: 'center',
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.navy,
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 13,
    color: theme.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
  logoutButton: {
    marginTop: 24,
    padding: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: theme.teal,
    fontSize: 14,
    fontWeight: '600',
  },
});
