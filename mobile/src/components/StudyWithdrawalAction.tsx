import { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import type { ParticipantWithdrawalRequestResponse } from '../types/study';
import { theme } from '../theme';

type Props = {
  studyId: string;
  withdrawn: boolean;
  request: ParticipantWithdrawalRequestResponse | null;
  submitting: boolean;
  disabled: boolean;
  onSubmit: (
    studyId: string,
    reason: string
  ) => Promise<ParticipantWithdrawalRequestResponse>;
};

const statusLabels = {
  PENDENTE: 'Solicitação de retirada pendente de análise.',
  EFETIVADA: 'Retirada efetivada.',
  REJEITADA: 'Solicitação de retirada rejeitada.',
} as const;

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : 'Não foi possível enviar a solicitação. Tente novamente.';
}

function formatRequestedAt(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function StudyWithdrawalAction({
  studyId,
  withdrawn,
  request,
  submitting,
  disabled,
  onSubmit,
}: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(
    null
  );

  async function handleSubmit() {
    setError('');
    try {
      const submittedRequest = await onSubmit(studyId, reason);
      setSubmittedRequestId(submittedRequest.id);
      setReason('');
      setDialogOpen(false);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  }

  return (
    <View style={styles.container} testID={`withdrawal-action-${studyId}`}>
      {request && (
        <View>
          <Text style={styles.status} testID={`withdrawal-status-${studyId}`}>
            {statusLabels[request.status]}
          </Text>
          <Text style={styles.requestedAt}>
            Enviada em {formatRequestedAt(request.requestedAt)}
          </Text>
        </View>
      )}
      {!withdrawn && (!request || request.status === 'REJEITADA') && (
        <TouchableOpacity
          accessibilityRole="button"
          disabled={disabled || submitting}
          onPress={() => {
            setError('');
            setDialogOpen(true);
          }}
          style={[
            styles.openButton,
            (disabled || submitting) && styles.disabled,
          ]}
          testID={`withdrawal-open-${studyId}`}
        >
          <Text style={styles.openButtonText}>
            {submitting ? 'Enviando solicitação...' : 'Solicitar retirada voluntária'}
          </Text>
        </TouchableOpacity>
      )}

      {request?.id === submittedRequestId &&
        request.status === 'PENDENTE' && (
          <Text
            style={styles.success}
            testID={`withdrawal-success-${studyId}`}
          >
            Solicitação enviada com sucesso.
          </Text>
        )}

      <Modal
        animationType="fade"
        onRequestClose={() => setDialogOpen(false)}
        transparent
        visible={dialogOpen}
      >
        <View style={styles.backdrop}>
          <View
            accessibilityViewIsModal
            style={styles.dialog}
            testID={`withdrawal-dialog-${studyId}`}
          >
            <Text style={styles.dialogTitle}>
              Solicitar retirada voluntária
            </Text>
            <Text style={styles.description}>
              A retirada depende da análise da equipe do estudo. A justificativa
              é opcional. Se a solicitação for rejeitada e sua participação
              continuar ativa, você poderá solicitar novamente.
            </Text>
            <TextInput
              accessibilityLabel="Justificativa opcional"
              maxLength={500}
              multiline
              onChangeText={setReason}
              placeholder="Justificativa (opcional)"
              style={styles.input}
              testID={`withdrawal-reason-${studyId}`}
              value={reason}
            />
            {error !== '' && (
              <Text
                accessibilityRole="alert"
                style={styles.error}
                testID={`withdrawal-error-${studyId}`}
              >
                {error}
              </Text>
            )}
            <View style={styles.buttons}>
              <TouchableOpacity
                accessibilityRole="button"
                disabled={submitting}
                onPress={() => {
                  setError('');
                  setDialogOpen(false);
                }}
                style={[styles.button, styles.cancelButton]}
                testID={`withdrawal-cancel-${studyId}`}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                disabled={submitting}
                onPress={handleSubmit}
                style={[
                  styles.button,
                  styles.submitButton,
                  submitting && styles.disabled,
                ]}
                testID={`withdrawal-submit-${studyId}`}
              >
                <Text style={styles.submitText}>
                  {submitting ? 'Enviando...' : 'Confirmar solicitação'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopColor: theme.border,
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },
  status: {
    color: theme.navy,
    fontSize: 13,
    fontWeight: '600',
  },
  requestedAt: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 4,
  },
  success: {
    color: theme.tealDark,
    fontSize: 13,
    marginTop: 8,
  },
  openButton: {
    alignItems: 'center',
    backgroundColor: theme.pale,
    borderRadius: 8,
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  openButtonText: {
    color: theme.tealDark,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.6,
  },
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  dialog: {
    backgroundColor: theme.white,
    borderRadius: 12,
    maxWidth: 480,
    padding: 20,
    width: '100%',
  },
  dialogTitle: {
    color: theme.navy,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  description: {
    color: theme.muted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },
  input: {
    backgroundColor: theme.white,
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
    color: theme.navy,
    fontSize: 14,
    minHeight: 90,
    padding: 10,
    textAlignVertical: 'top',
  },
  error: {
    color: theme.danger,
    fontSize: 13,
    marginTop: 8,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cancelButton: {
    backgroundColor: theme.background,
  },
  cancelText: {
    color: theme.navy,
    fontSize: 13,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: theme.teal,
  },
  submitText: {
    color: theme.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
