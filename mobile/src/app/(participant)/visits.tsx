
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { ScreenState } from '../../components/ScreenState';
import { VisitList } from '../../components/VisitList';
import {
  mockUpcomingVisits,
  mockVisitHistory,
} from '../../mocks/visits';
import { theme } from '../../theme';

type ViewState = 'success' | 'loading' | 'empty' | 'error';

export default function VisitsScreen() {
  const [state, setState] = useState<ViewState>('success');

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.intro}>
        Acompanhe suas próximas visitas e o
        histórico de comparecimento.
      </Text>

      {state === 'loading' && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.teal} />
          <Text style={styles.loadingText}>Carregando visitas...</Text>
        </View>
      )}

      {/* Listas de visitas fictícias */}
      {state === 'success' && (
        <>
          <Text style={styles.sectionTitle}>
            Próximas visitas
          </Text>

          <VisitList
            visits={mockUpcomingVisits}
            testID="upcoming-visits"
          />

          <Text style={styles.sectionTitle}>
            Histórico de visitas
          </Text>

          <VisitList
            visits={mockVisitHistory}
            testID="visits-history"
          />
        </>
      )}

      {/* Estado de lista vazia */}
      {state === 'empty' && (
        <ScreenState
          title="Nenhuma visita encontrada"
          description="Suas visitas agendadas aparecerão aqui quando estiverem disponíveis."
        />
      )}

      {/* Estado de erro */}
      {state === 'error' && (
        <ScreenState
          title="Erro ao carregar visitas"
          description="Não foi possível obter suas visitas."
          onRetry={() => setState('success')}
        />
      )}

      {/* Controles exclusivos do desenvolvimento */}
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
                  onPress={() => setState(item)}
                  style={styles.demoButton}
                  testID={`visits-state-${item}`}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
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
    lineHeight: 20,
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.navy,
    marginBottom: 14,
    marginTop: 8,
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
    marginTop: 24,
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
    borderRadius: 6,
    padding: 8,
  },

  demoButtonText: {
    fontSize: 11,
    color: theme.tealDark,
  },
});
