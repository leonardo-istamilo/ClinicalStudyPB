
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { useAuth } from '../../auth/AuthContext';
import { StudyList } from '../../components/StudyList';
import { ScreenState } from '../../components/ScreenState';
import { mockStudies } from '../../mocks/studies';
import { theme } from '../../theme';

type ListState = 'success' | 'loading' | 'empty' | 'error';

export default function StudiesScreen() {
  const router = useRouter();
  const { signOut } = useAuth();

  // Controla o estado atual da tela.
  const [state, setState] = useState<ListState>('success');
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await signOut();
      router.replace('/');
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Não foi possível encerrar a sessão. Tente novamente.'
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Texto introdutório */}
      <Text style={styles.intro}>
        Acompanhe os estudos clínicos dos quais você participa.
      </Text>

      {/* Estado de carregamento */}
      {state === 'loading' && (
        <View style={styles.loading}>
          <ActivityIndicator
            size="large"
            color={theme.teal}
            testID="studies-loading"
          />

          <Text style={styles.loadingText}>
            Carregando estudos...
          </Text>
        </View>
      )}

      {/* Estado de sucesso: lista de estudos fictícios */}
      {state === 'success' && (
        <StudyList studies={mockStudies} />
      )}

      {/* Estado de lista vazia */}
      {state === 'empty' && (
        <ScreenState
          title="Nenhum estudo encontrado"
          description="Você ainda não possui estudos clínicos vinculados."
        />
      )}

      {/* Estado de erro */}
      {state === 'error' && (
        <ScreenState
          title="Erro ao carregar estudos"
          description="Não foi possível obter seus estudos."
          onRetry={() => setState('success')}
        />
      )}

      {/* Botões para simular os estados durante o desenvolvimento */}
      {__DEV__ && (
        <View style={styles.demoArea}>
          <Text style={styles.demoTitle}>
            Simulação de estados
          </Text>

          <View style={styles.demoButtons}>
            {(['success', 'loading', 'empty', 'error'] as const).map(
              item => (
                <TouchableOpacity
                  key={item}
                  style={styles.demoButton}
                  onPress={() => setState(item)}
                  testID={`state-${item}`}
                  accessibilityRole="button"
                >
                  <Text style={styles.demoButtonText}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>
        </View>
      )}

      {/* Espaço reservado para a funcionalidade RF20 */}
      <View style={styles.withdrawalArea}>
        <Text style={styles.withdrawalTitle}>
          Retirada voluntária (RF20)
        </Text>

        <Text style={styles.withdrawalDescription}>
          Funcionalidade reservada para implementação futura.
        </Text>
      </View>

      {/* Botão de saída */}
      {logoutError !== '' && (
        <Text
          style={styles.logoutError}
          accessibilityRole="alert"
          testID="logout-error"
        >
          {logoutError}
        </Text>
      )}

      <TouchableOpacity
        onPress={handleLogout}
        style={styles.logoutButton}
        accessibilityRole="button"
        testID="logout-button"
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
    backgroundColor: theme.background,
  },

  content: {
    flexGrow: 1,
    padding: 20,
  },

  intro: {
    fontSize: 13,
    color: theme.muted,
    marginBottom: 20,
    lineHeight: 20,
  },

  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },

  loadingText: {
    color: theme.muted,
    marginTop: 12,
  },

  demoArea: {
    marginTop: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
  },

  demoTitle: {
    fontSize: 12,
    color: theme.muted,
    marginBottom: 10,
  },

  demoButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  demoButton: {
    backgroundColor: theme.pale,
    padding: 8,
    borderRadius: 6,
  },

  demoButtonText: {
    fontSize: 11,
    color: theme.tealDark,
  },

  withdrawalArea: {
    marginTop: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    backgroundColor: theme.white,
  },

  withdrawalTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.navy,
    marginBottom: 6,
  },

  withdrawalDescription: {
    fontSize: 12,
    color: theme.muted,
    lineHeight: 18,
  },

  logoutButton: {
    marginTop: 24,
    alignItems: 'center',
    padding: 12,
  },

  logoutText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.teal,
  },

  logoutError: {
    marginTop: 16,
    color: theme.danger,
    textAlign: 'center',
  },
});
