import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import type { VisitWithAttendance } from '../types/visit';
import { theme } from '../theme';

type Props = {
  visit: VisitWithAttendance;
  busy: boolean;
  disabled: boolean;
  feedback: string | null;
  onConfirm: (scheduledVisitId: string) => Promise<void>;
  onRequestReschedule: (
    scheduledVisitId: string,
    proposedAt: string,
    reason: string
  ) => Promise<void>;
};

const requestStatusLabels = {
  PENDENTE: 'Pendente',
  APROVADA: 'Aprovada',
  REJEITADA: 'Rejeitada',
} as const;

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

function parseProposedDate(date: string, time: string): string | null {
  const dateMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date.trim());
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());

  if (!dateMatch || !timeMatch) return null;

  const [, dayText, monthText, yearText] = dateMatch;
  const [, hourText, minuteText] = timeMatch;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const localDate = new Date(year, month - 1, day, hour, minute);

  if (
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day ||
    localDate.getHours() !== hour ||
    localDate.getMinutes() !== minute ||
    localDate.getTime() <= Date.now()
  ) {
    return null;
  }

  return localDate.toISOString();
}

function errorMessage(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : 'Não foi possível concluir a operação.';
}

export function VisitActions({
  visit,
  busy,
  disabled,
  feedback,
  onConfirm,
  onRequestReschedule,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const isPending = visit.rescheduleRequest?.status === 'PENDENTE';

  async function handleConfirm() {
    setError('');
    if (new Date(visit.scheduledAt).getTime() <= Date.now()) {
      setError('Só é possível confirmar visitas futuras.');
      return;
    }

    try {
      await onConfirm(visit.scheduledVisitId);
    } catch (operationError) {
      setError(errorMessage(operationError));
    }
  }

  async function handleSubmitReschedule() {
    setError('');
    if (new Date(visit.scheduledAt).getTime() <= Date.now()) {
      setError('Só é possível reagendar visitas futuras.');
      return;
    }

    const proposedAt = parseProposedDate(date, time);

    if (!proposedAt) {
      setError('Informe uma data e horário futuros válidos.');
      return;
    }

    try {
      await onRequestReschedule(
        visit.scheduledVisitId,
        proposedAt,
        reason
      );
      setShowForm(false);
      setDate('');
      setTime('');
      setReason('');
    } catch (operationError) {
      setError(errorMessage(operationError));
    }
  }

  return (
    <View style={styles.container} testID={`visit-actions-${visit.scheduledVisitId}`}>
      {visit.confirmation && (
        <Text style={styles.status}>
          Presença confirmada em {formatDate(visit.confirmation.confirmedAt)}.
        </Text>
      )}

      {visit.rescheduleRequest && (
        <View style={styles.requestStatus}>
          <Text style={styles.status}>
            Reagendamento: {requestStatusLabels[visit.rescheduleRequest.status]}.
          </Text>
          <Text style={styles.details}>
            Data proposta: {formatDate(visit.rescheduleRequest.proposedAt)}
          </Text>
          {visit.rescheduleRequest.decisionNote && (
            <Text style={styles.details}>
              Observação: {visit.rescheduleRequest.decisionNote}
            </Text>
          )}
        </View>
      )}

      {feedback && <Text style={styles.success}>{feedback}</Text>}
      {error && <Text style={styles.error}>{error}</Text>}

      {!visit.confirmation && !isPending && (
        <TouchableOpacity
          accessibilityRole="button"
          disabled={busy || disabled}
          onPress={handleConfirm}
          style={[
            styles.button,
            styles.primaryButton,
            (busy || disabled) && styles.disabled,
          ]}
          testID={`confirm-visit-${visit.scheduledVisitId}`}
        >
          <Text style={styles.primaryButtonText}>
            {busy ? 'Processando...' : 'Confirmar presença'}
          </Text>
        </TouchableOpacity>
      )}

      {!isPending && !showForm && (
        <TouchableOpacity
          accessibilityRole="button"
          disabled={busy || disabled}
          onPress={() => {
            setError('');
            setShowForm(true);
          }}
          style={[
            styles.button,
            styles.secondaryButton,
            (busy || disabled) && styles.disabled,
          ]}
          testID={`open-reschedule-${visit.scheduledVisitId}`}
        >
          <Text style={styles.secondaryButtonText}>Solicitar reagendamento</Text>
        </TouchableOpacity>
      )}

      {showForm && (
        <View style={styles.form}>
          <Text style={styles.label}>Nova data e horário (horário local)</Text>
          <View style={styles.dateRow}>
            <TextInput
              accessibilityLabel="Nova data"
              autoCapitalize="none"
              keyboardType="numbers-and-punctuation"
              maxLength={10}
              onChangeText={setDate}
              placeholder="DD/MM/AAAA"
              style={[styles.input, styles.dateInput]}
              testID={`reschedule-date-${visit.scheduledVisitId}`}
              value={date}
            />
            <TextInput
              accessibilityLabel="Novo horário"
              autoCapitalize="none"
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              onChangeText={setTime}
              placeholder="HH:MM"
              style={[styles.input, styles.timeInput]}
              testID={`reschedule-time-${visit.scheduledVisitId}`}
              value={time}
            />
          </View>
          <TextInput
            accessibilityLabel="Motivo do reagendamento"
            maxLength={500}
            multiline
            onChangeText={setReason}
            placeholder="Motivo (opcional)"
            style={[styles.input, styles.reasonInput]}
            testID={`reschedule-reason-${visit.scheduledVisitId}`}
            value={reason}
          />
          <View style={styles.formButtons}>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={busy || disabled}
              onPress={() => setShowForm(false)}
              style={[styles.button, styles.cancelButton]}
              testID={`cancel-reschedule-${visit.scheduledVisitId}`}
            >
              <Text style={styles.secondaryButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={busy || disabled}
              onPress={handleSubmitReschedule}
              style={[
                styles.button,
                styles.primaryButton,
                (busy || disabled) && styles.disabled,
              ]}
              testID={`submit-reschedule-${visit.scheduledVisitId}`}
            >
              <Text style={styles.primaryButtonText}>
                {busy ? 'Enviando...' : 'Enviar solicitação'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
    marginTop: 14,
    paddingTop: 12,
  },
  requestStatus: {
    marginBottom: 8,
  },
  status: {
    color: theme.navy,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 5,
  },
  details: {
    color: theme.muted,
    fontSize: 12,
    marginBottom: 4,
  },
  success: {
    color: theme.tealDark,
    fontSize: 13,
    marginBottom: 8,
  },
  error: {
    color: theme.danger,
    fontSize: 13,
    marginBottom: 8,
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  primaryButton: {
    backgroundColor: theme.teal,
    marginBottom: 8,
  },
  primaryButtonText: {
    color: theme.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: theme.pale,
  },
  secondaryButtonText: {
    color: theme.tealDark,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: theme.background,
    flex: 1,
  },
  disabled: {
    opacity: 0.6,
  },
  form: {
    marginTop: 10,
  },
  label: {
    color: theme.navy,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: theme.white,
    borderColor: theme.border,
    borderRadius: 8,
    borderWidth: 1,
    color: theme.navy,
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  dateInput: {
    flex: 1,
  },
  timeInput: {
    width: 96,
  },
  reasonInput: {
    minHeight: 70,
    marginTop: 8,
    textAlignVertical: 'top',
  },
  formButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});
