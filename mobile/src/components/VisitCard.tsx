
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { Visit, VisitWithAttendance, VisitWithReschedule } from '../types/visit';
import { theme } from '../theme';
import { VisitActions } from './VisitActions';
import { VisitRescheduleStatus } from './VisitRescheduleStatus';

type Props = {
  visit: Visit | VisitWithAttendance | VisitWithReschedule;
  attendanceActions?: {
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
};

const statusLabels: Record<Visit['status'], string> = {
  AGENDADA: 'Agendada',
  REALIZADA: 'Realizada',
  AUSENTE: 'Ausente',
  CANCELADA: 'Cancelada',
};

export function VisitCard({ visit, attendanceActions }: Props) {
  const isScheduled = visit.status === 'AGENDADA';
  const isCompleted = visit.status === 'REALIZADA';
  const isAbsent = visit.status === 'AUSENTE';
  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(visit.scheduledAt));

  return (
    <View
      style={styles.card}
      testID={`visit-card-${visit.scheduledVisitId}`}
    >
      <Text style={styles.title}>
        {visit.plannedVisitName}
      </Text>

      <Text style={styles.date}>
        Data e horário: {formattedDate}
      </Text>

      <Text style={styles.study}>
        Estudo: {visit.studyTitle}
      </Text>

      <View
        style={[
          styles.badge,
          isScheduled
            ? styles.scheduledBadge
            : isCompleted
              ? styles.completedBadge
              : isAbsent
                ? styles.absentBadge
                : styles.cancelledBadge,
        ]}
      >
        <Text
          style={[
            styles.badgeText,
            isScheduled
              ? styles.scheduledText
              : isCompleted
                ? styles.completedText
                : isAbsent
                  ? styles.absentText
                  : styles.cancelledText,
          ]}
        >
          {statusLabels[visit.status]}
        </Text>
      </View>

      {!attendanceActions && 'rescheduleRequest' in visit && (
        <VisitRescheduleStatus request={visit.rescheduleRequest} />
      )}

      {attendanceActions &&
        visit.status === 'AGENDADA' &&
        'confirmation' in visit && (
          <VisitActions
            visit={visit}
            busy={attendanceActions.busy}
            disabled={attendanceActions.disabled}
            feedback={attendanceActions.feedback}
            onConfirm={attendanceActions.onConfirm}
            onRequestReschedule={attendanceActions.onRequestReschedule}
          />
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.navy,
    marginBottom: 8,
  },

  date: {
    fontSize: 13,
    color: theme.muted,
    marginBottom: 10,
  },

  study: {
    fontSize: 12,
    color: theme.muted,
    marginBottom: 10,
  },

  badge: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  scheduledBadge: {
    backgroundColor: theme.pale,
  },

  scheduledText: {
    color: theme.tealDark,
  },

  completedBadge: {
    backgroundColor: '#E8F0FF',
  },

  completedText: {
    color: '#2458A6',
  },

  absentBadge: {
    backgroundColor: '#FEF3C7',
  },

  absentText: {
    color: '#92400E',
  },

  cancelledBadge: {
    backgroundColor: '#FDECEC',
  },

  cancelledText: {
    color: theme.danger,
  },
});
