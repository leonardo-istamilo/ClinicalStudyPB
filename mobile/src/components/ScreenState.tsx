
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { theme } from '../theme';

type Props = {
  title: string;
  description: string;
  onRetry?: () => void;
};

export function ScreenState({
  title,
  description,
  onRetry,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {title}
      </Text>

      <Text style={styles.description}>
        {description}
      </Text>

      {onRetry && (
        <TouchableOpacity
          style={styles.button}
          onPress={onRetry}
          testID="retry-button"
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>
            Tentar novamente
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 28,
    marginTop: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.navy,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: theme.muted,
    textAlign: 'center',
    lineHeight: 21,
  },
  button: {
    backgroundColor: theme.teal,
    borderRadius: 8,
    padding: 12,
    marginTop: 20,
  },
  buttonText: {
    color: theme.white,
    fontWeight: '700',
  },
});
