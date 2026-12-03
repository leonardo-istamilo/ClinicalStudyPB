
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { Study } from '../types/study';
import { theme } from '../theme';

type Props = {
  study: Study;
};

const statusLabels: Record<Study['studyStatus'], string> = {
  PLANEJAMENTO: 'Em planejamento',
  RECRUTAMENTO: 'Em recrutamento',
  EXECUCAO: 'Em execução',
  ENCERRADO: 'Encerrado',
};

export function StudyCard({ study }: Props) {
  const isActive = !study.withdrawn && study.studyStatus !== 'ENCERRADO';

  return (
    <View
      style={styles.card}
      testID={`study-card-${study.studyId}`}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          {study.title}
        </Text>

        <View
          style={[
            styles.badge,
            isActive ? styles.activeBadge : styles.otherBadge,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              isActive ? styles.activeText : styles.otherText,
            ]}
          >
            {statusLabels[study.studyStatus]}
          </Text>
        </View>
      </View>

      <Text style={styles.description}>
        {study.objective}
      </Text>

      <Text style={styles.period}>
        Período: {formatDate(study.startDate)} a {formatDate(study.endDate)}
      </Text>

      {study.withdrawn && (
        <Text style={styles.withdrawn}>
          Participação encerrada
        </Text>
      )}
    </View>
  );
}

function formatDate(date: string): string {
  return date.split('-').reverse().join('/');
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.navy,
    marginBottom: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  activeBadge: {
    backgroundColor: theme.pale,
  },
  otherBadge: {
    backgroundColor: theme.background,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  activeText: {
    color: theme.tealDark,
  },
  otherText: {
    color: theme.muted,
  },
  period: {
    fontSize: 12,
    color: theme.muted,
    marginTop: 10,
  },
  description: {
    fontSize: 13,
    color: theme.navy,
    lineHeight: 20,
  },
  withdrawn: {
    fontSize: 12,
    color: theme.muted,
    marginTop: 8,
  },
});
