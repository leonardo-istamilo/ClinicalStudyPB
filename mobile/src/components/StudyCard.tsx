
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

export function StudyCard({ study }: Props) {
  const isActive = study.status === 'Em andamento';

  return (
    <View
      style={styles.card}
      testID={`study-card-${study.id}`}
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
            {study.status}
          </Text>
        </View>
      </View>

      <Text style={styles.code}>
        Código: {study.code}
      </Text>

      <Text style={styles.description}>
        {study.description}
      </Text>
    </View>
  );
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
  code: {
    fontSize: 12,
    color: theme.muted,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: theme.navy,
    lineHeight: 20,
  },
});
