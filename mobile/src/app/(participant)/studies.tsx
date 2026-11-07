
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

import { StudyCard } from '../../components/StudyCard';
import { ScreenState } from '../../components/ScreenState';
import { mockStudies } from '../../mocks/studies';
import { theme } from '../../theme';

type ListState =
  | 'success'
  | 'loading'
  | 'empty'
  | 'error';

export default function StudiesScreen() {
  const router = useRouter();

  const [state, setState] = useState<ListState>('success');

  const handleLogout = () => {
    // Logout provisório até a implementação
    // do gerenciamento de autenticação.
    router.replace('/');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.intro}>
        Acompanhe os estudos clínicos dos quais
        você participa.
      </Text>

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

      {state === 'success' && (
        <View testID="studies-list">
          {mockStudies.map(study => (
            <StudyCard
              key={study.id}
              study={study}
            />
          ))}
        </View>
      )}

      {state === 'empty' && (
        <ScreenState
          title="Nenhum estudo encontrado"
          description="Você ainda não possui estudos clínicos vinculados."
        />
      )}

      {state === 'error' && (
        <ScreenState
          title="Erro ao carregar estudos"
          description="Não foi possível obter seus estudos."
          onRetry={() => setState('success')}
        />
      )}

      {__DEV__ && (
        <View style={styles.demoArea}>
          <Text style={styles.demoTitle}>
            Simulação de estados
          </Text>

          <View style={styles.demoButtons}>
            {(['success', 'loading', 'empty', 'error'] as const)
              .map(item => (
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
              ))}
          </View>
        </View>
      )}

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
});
