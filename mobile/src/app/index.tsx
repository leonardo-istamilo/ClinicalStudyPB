
import { useState } from 'react';
import {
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

import { theme } from '../theme';

export default function LoginScreen() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    // Temporário: autenticação real será implementada
    // nas tasks #3695, #3696 e #3697.
    router.replace('/(participant)/studies');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
            CPF ou E-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Digite seu CPF ou e-mail"
            placeholderTextColor={theme.muted}
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
            autoCorrect={false}
            testID="login-identifier"
          />

          <Text style={styles.label}>
            Senha
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            placeholderTextColor={theme.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            testID="login-password"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            testID="login-button"
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              Entrar
            </Text>
          </TouchableOpacity>

          {__DEV__ && (
            <Text style={styles.demoText}>
              Modo de demonstração: login ainda sem autenticação.
            </Text>
          )}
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
  button: {
    backgroundColor: theme.teal,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: theme.white,
    fontWeight: '700',
    fontSize: 15,
  },
  demoText: {
    marginTop: 18,
    color: theme.muted,
    fontSize: 11,
    textAlign: 'center',
  },
});
