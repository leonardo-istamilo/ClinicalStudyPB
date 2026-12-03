
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '../../auth/AuthContext';
import { ScreenState } from '../../components/ScreenState';
import { VisitList } from '../../components/VisitList';
import { getMyVisits } from '../../services/participantApi';
import type { MyVisitsResponse } from '../../types/visit';
import { theme } from '../../theme';

type ViewState = 'success' | 'loading' | 'empty' | 'error';

function getLoadErrorMessage(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : 'Não foi possível obter suas visitas.';
}

export default function VisitsScreen() {
  const { session } = useAuth();
  const token = session?.token;
  const [visits, setVisits] = useState<MyVisitsResponse>({
    upcoming: [],
    history: [],
  });
  const [state, setState] = useState<ViewState>('loading');
  const [loadError, setLoadError] = useState('');

  const requestVisits = useCallback(() => {
    if (!token) {
      return Promise.reject(
        new Error('Sua sessão expirou. Entre novamente.')
      );
    }

    return getMyVisits(token);
  }, [token]);

  const showVisits = useCallback((response: MyVisitsResponse) => {
    setVisits(response);
    setState(
      response.upcoming.length === 0 && response.history.length === 0
        ? 'empty'
        : 'success'
    );
  }, []);

  const showLoadError = useCallback((error: unknown) => {
    setLoadError(getLoadErrorMessage(error));
    setState('error');
  }, []);

  const loadVisits = useCallback(async () => {
    setLoadError('');
    setState('loading');

    try {
      showVisits(await requestVisits());
    } catch (error) {
      showLoadError(error);
    }
  }, [requestVisits, showLoadError, showVisits]);

  useEffect(() => {
    let active = true;

    requestVisits()
      .then(response => {
        if (active) showVisits(response);
      })
      .catch(error => {
        if (active) showLoadError(error);
      });

    return () => {
      active = false;
    };
  }, [requestVisits, showLoadError, showVisits]);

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
          <ActivityIndicator
            size="large"
            color={theme.teal}
            testID="visits-loading"
          />
          <Text style={styles.loadingText}>Carregando visitas...</Text>
        </View>
      )}

      {state === 'success' && (
        <>
          <Text style={styles.sectionTitle}>
            Próximas visitas
          </Text>

          {visits.upcoming.length > 0 ? (
            <VisitList visits={visits.upcoming} testID="upcoming-visits" />
          ) : (
            <Text style={styles.emptySection}>
              Nenhuma próxima visita agendada.
            </Text>
          )}

          <Text style={styles.sectionTitle}>
            Histórico de visitas
          </Text>

          {visits.history.length > 0 ? (
            <VisitList visits={visits.history} testID="visits-history" />
          ) : (
            <Text style={styles.emptySection}>
              Nenhuma visita no histórico.
            </Text>
          )}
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
          description={loadError}
          onRetry={loadVisits}
        />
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

  emptySection: {
    fontSize: 13,
    color: theme.muted,
    marginBottom: 18,
  },
});
