
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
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
import {
  confirmMyVisit,
  getMyVisitConfirmation,
  getMyVisitRescheduleRequests,
  getMyVisits,
  requestMyVisitReschedule,
} from '../../services/participantApi';
import type {
  VisitRescheduleRequestResponse,
  VisitWithAttendance,
  VisitWithReschedule,
} from '../../types/visit';
import { theme } from '../../theme';

type ViewState = 'success' | 'loading' | 'empty' | 'error';

type VisitsView = {
  upcoming: VisitWithAttendance[];
  history: VisitWithReschedule[];
};

type ActionFeedback = {
  scheduledVisitId: string;
  message: string;
};

function getLoadErrorMessage(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : 'Não foi possível obter suas visitas.';
}

export default function VisitsScreen() {
  const { session } = useAuth();
  const token = session?.token;
  const [visits, setVisits] = useState<VisitsView>({
    upcoming: [],
    history: [],
  });
  const [state, setState] = useState<ViewState>('loading');
  const [loadError, setLoadError] = useState('');
  const [busyVisitId, setBusyVisitId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] =
    useState<ActionFeedback | null>(null);

  const requestVisits = useCallback(async (): Promise<VisitsView> => {
    if (!token) {
      throw new Error('Sua sessão expirou. Entre novamente.');
    }

    const [response, requests] = await Promise.all([
      getMyVisits(token),
      getMyVisitRescheduleRequests(token),
    ]);
    const newestRequestByVisit = new Map<
      string,
      VisitRescheduleRequestResponse
    >();

    [...requests]
      .sort(
        (left, right) =>
          new Date(right.requestedAt).getTime() -
          new Date(left.requestedAt).getTime()
      )
      .forEach(request => {
        if (!newestRequestByVisit.has(request.scheduledVisitId)) {
          newestRequestByVisit.set(request.scheduledVisitId, request);
        }
      });

    const upcoming = await Promise.all(
      response.upcoming.map(async visit => ({
        ...visit,
        confirmation: await getMyVisitConfirmation(
          token,
          visit.scheduledVisitId
        ),
        rescheduleRequest:
          newestRequestByVisit.get(visit.scheduledVisitId) ?? null,
      }))
    );

    const history = response.history.map(visit => ({
      ...visit,
      rescheduleRequest: newestRequestByVisit.get(visit.scheduledVisitId) ?? null,
    }));

    return { upcoming, history };
  }, [token]);

  const showVisits = useCallback((response: VisitsView) => {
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

  const refreshAfterAction = useCallback(async () => {
    try {
      showVisits(await requestVisits());
    } catch (error) {
      showLoadError(error);
    }
  }, [requestVisits, showLoadError, showVisits]);

  const confirmPresence = useCallback(
    async (scheduledVisitId: string) => {
      if (!token) throw new Error('Sua sessão expirou. Entre novamente.');

      setBusyVisitId(scheduledVisitId);
      setActionFeedback(null);
      try {
        await confirmMyVisit(token, scheduledVisitId);
        setActionFeedback({
          scheduledVisitId,
          message: 'Presença confirmada com sucesso.',
        });
        await refreshAfterAction();
      } finally {
        setBusyVisitId(null);
      }
    },
    [refreshAfterAction, token]
  );

  const requestReschedule = useCallback(
    async (
      scheduledVisitId: string,
      proposedAt: string,
      reason: string
    ) => {
      if (!token) throw new Error('Sua sessão expirou. Entre novamente.');

      setBusyVisitId(scheduledVisitId);
      setActionFeedback(null);
      try {
        await requestMyVisitReschedule(
          token,
          scheduledVisitId,
          proposedAt,
          reason
        );
        setActionFeedback({
          scheduledVisitId,
          message: 'Solicitação de reagendamento enviada.',
        });
        await refreshAfterAction();
      } finally {
        setBusyVisitId(null);
      }
    },
    [refreshAfterAction, token]
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setState('loading');
      setLoadError('');
      setActionFeedback(null);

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
    }, [requestVisits, showLoadError, showVisits])
  );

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
            <VisitList
              attendanceActions={{
                busyVisitId,
                feedbackVisitId: actionFeedback?.scheduledVisitId ?? null,
                feedback: actionFeedback?.message ?? null,
                onConfirm: confirmPresence,
                onRequestReschedule: requestReschedule,
              }}
              visits={visits.upcoming}
              testID="upcoming-visits"
            />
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
