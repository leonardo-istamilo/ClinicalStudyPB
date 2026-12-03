
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { useAuth } from '../../auth/AuthContext';
import { StudyList } from '../../components/StudyList';
import { ScreenState } from '../../components/ScreenState';
import {
  getMyStudies,
  getMyWithdrawalRequest,
  requestMyWithdrawal,
} from '../../services/participantApi';
import type {
  ParticipantWithdrawalRequestResponse,
  StudyWithWithdrawalRequest,
} from '../../types/study';
import { theme } from '../../theme';

type ListState = 'success' | 'loading' | 'empty' | 'error';

function getLoadErrorMessage(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : 'Não foi possível obter seus estudos.';
}

export default function StudiesScreen() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const token = session?.token;
  const [studies, setStudies] = useState<StudyWithWithdrawalRequest[]>([]);
  const [state, setState] = useState<ListState>('loading');
  const [loadError, setLoadError] = useState('');
  const [refreshWarning, setRefreshWarning] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [submittingStudyId, setSubmittingStudyId] = useState<string | null>(
    null
  );
  const hasLoadedStudies = useRef(false);

  const requestStudies = useCallback(async (): Promise<
    StudyWithWithdrawalRequest[]
  > => {
    if (!token) {
      throw new Error('Sua sessão expirou. Entre novamente.');
    }

    const result = await getMyStudies(token);
    return Promise.all(
      result.map(async study => ({
        ...study,
        withdrawalRequest: await getMyWithdrawalRequest(token, study.studyId),
      }))
    );
  }, [token]);

  const showStudies = useCallback((result: StudyWithWithdrawalRequest[]) => {
    setStudies(result);
    setState(result.length === 0 ? 'empty' : 'success');
  }, []);

  const showLoadError = useCallback((error: unknown) => {
    setLoadError(getLoadErrorMessage(error));
    setState('error');
  }, []);

  const loadStudies = useCallback(async () => {
    setLoadError('');
    setRefreshWarning('');
    setState('loading');

    try {
      showStudies(await requestStudies());
      hasLoadedStudies.current = true;
    } catch (error) {
      hasLoadedStudies.current = true;
      showLoadError(error);
    }
  }, [requestStudies, showLoadError, showStudies]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      if (!hasLoadedStudies.current) {
        setState('loading');
      }

      requestStudies()
        .then(result => {
          if (active) {
            hasLoadedStudies.current = true;
            setRefreshWarning('');
            showStudies(result);
          }
        })
        .catch(error => {
          if (active) {
            hasLoadedStudies.current = true;
            showLoadError(error);
          }
        });

      return () => {
        active = false;
      };
    }, [requestStudies, showLoadError, showStudies])
  );

  const handleWithdrawalRequest = useCallback(
    async (
      studyId: string,
      reason: string
    ): Promise<ParticipantWithdrawalRequestResponse> => {
      if (!token) throw new Error('Sua sessão expirou. Entre novamente.');

      setSubmittingStudyId(studyId);
      setRefreshWarning('');
      try {
        const request = await requestMyWithdrawal(token, studyId, reason);
        setStudies(current =>
          current.map(study =>
            study.studyId === studyId
              ? { ...study, withdrawalRequest: request }
              : study
          )
        );

        void requestStudies()
          .then(result => {
            hasLoadedStudies.current = true;
            setRefreshWarning('');
            showStudies(result);
          })
          .catch(error => {
            setRefreshWarning(
              `Solicitação enviada, mas não foi possível atualizar a situação: ${getLoadErrorMessage(error)}`
            );
          });
        return request;
      } finally {
        setSubmittingStudyId(null);
      }
    },
    [requestStudies, showStudies, token]
  );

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
      <Text style={styles.intro}>
        Acompanhe os estudos clínicos dos quais você participa.
      </Text>

      {refreshWarning !== '' && (
        <Text
          accessibilityRole="alert"
          style={styles.refreshWarning}
          testID="studies-refresh-warning"
        >
          {refreshWarning}
        </Text>
      )}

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
        <StudyList
          onRequestWithdrawal={handleWithdrawalRequest}
          studies={studies}
          submittingStudyId={submittingStudyId}
        />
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
          description={loadError}
          onRetry={loadStudies}
        />
      )}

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

  refreshWarning: {
    color: theme.danger,
    fontSize: 13,
    marginBottom: 12,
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
