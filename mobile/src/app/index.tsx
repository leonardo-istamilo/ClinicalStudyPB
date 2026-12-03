
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { useAuth } from '../auth/AuthContext';
import { theme } from '../theme';

export default function LoginScreen() {
  const router = useRouter();
  const {
    session,
    isLoading: isSessionLoading,
    sessionError,
    signIn,
    clearSessionError,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (session) {
      router.replace('/(participant)/studies');
    }
  }, [router, session]);

  const validateFields = (): boolean => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password) {
      setError('Preencha o e-mail e a senha.');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setError('Informe um e-mail válido.');
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (loading || isSessionLoading) return;

    setError('');
    clearSessionError();

    if (!validateFields()) return;

    setLoading(true);

    try {
      await signIn({ email: email.trim(), password });
      router.replace('/(participant)/studies');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro inesperado. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const visibleError = error || sessionError || '';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <Text style={styles.title}>
            ClinicalStudyPB
          </Text>

          <Text style={styles.subtitle}>
            Portal do Participante
          </Text>

          <Text style={styles.label}>
            E-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Digite seu e-mail"
            placeholderTextColor={theme.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            testID="login-email"
          />

          <Text style={styles.label}>
            Senha
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            placeholderTextColor={theme.muted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            editable={!loading}
            testID="login-password"
          />

          {visibleError !== '' && (
            <View
              style={styles.errorContainer}
              testID="login-error"
              accessibilityRole="alert"
            >
              <Text style={styles.errorText}>
                {visibleError}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.button,
              (loading || isSessionLoading) && styles.buttonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading || isSessionLoading}
            testID="login-button"
            accessibilityRole="button"
            accessibilityLabel="Entrar"
          >
            {loading ? (
              <View style={styles.loadingContent}>
                <ActivityIndicator
                  color={theme.white}
                  size="small"
                  testID="login-loading"
                />

                <Text style={styles.buttonText}>
                  Entrando...
                </Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>
                Entrar
              </Text>
            )}
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.white,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
  },

  form: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.teal,
    textAlign: 'center',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    color: theme.muted,
    textAlign: 'center',
    marginBottom: 30,
  },

  label: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.navy,
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.navy,
    marginBottom: 16,
  },

  errorContainer: {
    backgroundColor: '#FDECEC',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },

  errorText: {
    color: theme.danger,
    fontSize: 13,
    lineHeight: 19,
  },

  button: {
    backgroundColor: theme.teal,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: theme.white,
    fontWeight: '700',
    fontSize: 15,
  },

  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  demoText: {
    marginTop: 18,
    color: theme.muted,
    fontSize: 11,
    textAlign: 'center',
  },
});
