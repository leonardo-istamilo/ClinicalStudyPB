
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { Visit } from '../types/visit';
import { theme } from '../theme';

type Props = {
  visit: Visit;
};

export function VisitCard({ visit }: Props) {
  const isScheduled = visit.status === 'Agendada';
  const isCompleted = visit.status === 'Realizada';

  const formattedDate = visit.date
    .split('-')
    .reverse()
    .join('/');

  return (
    <View
      style={styles.card}
      testID={`visit-card-${visit.id}`}
    >
      <Text style={styles.title}>
        {visit.name}
      </Text>

      <Text style={styles.date}>
        Data: {formattedDate}
      </Text>

      <View
        style={[
          styles.badge,
          isScheduled
            ? styles.scheduledBadge
            : isCompleted
              ? styles.completedBadge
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
                : styles.cancelledText,
          ]}
        >
          {visit.status}
        </Text>
      </View>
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

  cancelledBadge: {
    backgroundColor: '#FDECEC',
  },

  cancelledText: {
    color: theme.danger,
  },
});
