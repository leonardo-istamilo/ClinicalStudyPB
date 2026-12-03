import React from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';
import { Text, TouchableOpacity, View } from 'react-native';

import {
  AuthProvider,
  useAuth,
} from '../src/auth/AuthContext';
import { ApiHttpError } from '../src/services/apiErrors';
import {
  getCurrentUser,
  login,
} from '../src/services/authApi';
import {
  clearAuthSession,
  isAuthSessionExpired,
  readAuthSession,
  saveAuthSession,
} from '../src/services/authStorage';
import type {
  AuthUser,
  LoginResponse,
} from '../src/types/auth';

jest.mock('../src/services/authApi', () => ({
  getCurrentUser: jest.fn(),
  login: jest.fn(),
}));

jest.mock('../src/services/authStorage', () => ({
  clearAuthSession: jest.fn(),
  isAuthSessionExpired: jest.requireActual('../src/services/authStorage')
    .isAuthSessionExpired,
  readAuthSession: jest.fn(),
  saveAuthSession: jest.fn(),
}));

const mockedGetCurrentUser =
  getCurrentUser as jest.MockedFunction<typeof getCurrentUser>;
const mockedLogin = login as jest.MockedFunction<typeof login>;
const mockedClearSession =
  clearAuthSession as jest.MockedFunction<typeof clearAuthSession>;
const mockedReadSession =
  readAuthSession as jest.MockedFunction<typeof readAuthSession>;
const mockedSaveSession =
  saveAuthSession as jest.MockedFunction<typeof saveAuthSession>;

const user: AuthUser = {
  id: 'b6b52147-b42d-4c93-bceb-a932588c8f73',
  name: 'Demo PARTICIPANTE',
  email: 'participante@clinicalstudypb.local',
  role: 'PARTICIPANTE',
  active: true,
  createdAt: '2026-12-03T08:00:00Z',
};

function createLoginResponse(
  expiresAt = new Date(Date.now() + 60_000).toISOString()
): LoginResponse {
  return {
    token: 'test-token',
    type: 'Bearer',
    expiresAt,
    user,
  };
}

function AuthProbe() {
  const { session, isLoading, sessionError, signIn, signOut } = useAuth();

  return (
    <View>
      <Text testID="auth-loading">{String(isLoading)}</Text>
      <Text testID="auth-user">{session?.user.email ?? 'none'}</Text>
      {sessionError && <Text testID="auth-error">{sessionError}</Text>}
      <TouchableOpacity
        testID="sign-in"
        onPress={() => {
          void signIn({ email: user.email, password: 'Senha@123' });
        }}
      >
        <Text>Sign in</Text>
      </TouchableOpacity>
      <TouchableOpacity
        testID="sign-out"
        onPress={() => {
          void signOut();
        }}
      >
        <Text>Sign out</Text>
      </TouchableOpacity>
    </View>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedReadSession.mockResolvedValue(null);
    mockedSaveSession.mockResolvedValue(undefined);
    mockedClearSession.mockResolvedValue(undefined);
  });

  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
  });

  it('restaura sessão persistida consultando o usuário autenticado', async () => {
    const response = createLoginResponse();
    mockedReadSession.mockResolvedValue({
      token: response.token,
      type: 'Bearer',
      expiresAt: response.expiresAt,
    });
    mockedGetCurrentUser.mockResolvedValue(user);

    const screen = await render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-user').props.children).toBe(user.email);
    });
    expect(mockedGetCurrentUser).toHaveBeenCalledWith(response.token);
    expect(screen.getByTestId('auth-loading').props.children).toBe('false');
  });

  it('remove uma sessão expirada antes de abrir o portal', async () => {
    mockedReadSession.mockResolvedValue({
      token: 'expired-token',
      type: 'Bearer',
      expiresAt: '2020-01-01T00:00:00Z',
    });

    const screen = await render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(mockedClearSession).toHaveBeenCalledTimes(1);
    });
    expect(mockedGetCurrentUser).not.toHaveBeenCalled();
    expect(screen.getByTestId('auth-user').props.children).toBe('none');
    expect(screen.getByTestId('auth-error').props.children).toBe(
      'Sua sessão expirou. Entre novamente.'
    );
    expect(isAuthSessionExpired('2020-01-01T00:00:00Z')).toBe(true);
  });

  it('remove a sessão quando a API rejeita o token restaurado', async () => {
    const response = createLoginResponse();
    mockedReadSession.mockResolvedValue({
      token: response.token,
      type: 'Bearer',
      expiresAt: response.expiresAt,
    });
    mockedGetCurrentUser.mockRejectedValue(
      new ApiHttpError(401, 'Não autenticado')
    );

    const screen = await render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(mockedClearSession).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByTestId('auth-user').props.children).toBe('none');
    expect(screen.getByTestId('auth-error').props.children).toBe(
      'Sua sessão expirou. Entre novamente.'
    );
  });

  it('salva token após login e atualiza o contexto', async () => {
    const response = createLoginResponse();
    mockedLogin.mockResolvedValue(response);

    const screen = await render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await fireEvent.press(screen.getByTestId('sign-in'));

    await waitFor(() => {
      expect(screen.getByTestId('auth-user').props.children).toBe(user.email);
    });
    expect(mockedSaveSession).toHaveBeenCalledWith({
      token: response.token,
      type: 'Bearer',
      expiresAt: response.expiresAt,
    });
  });

  it('limpa a sessão persistida e o contexto ao sair', async () => {
    const response = createLoginResponse();
    mockedReadSession.mockResolvedValue({
      token: response.token,
      type: 'Bearer',
      expiresAt: response.expiresAt,
    });
    mockedGetCurrentUser.mockResolvedValue(user);

    const screen = await render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-user').props.children).toBe(user.email);
    });

    await fireEvent.press(screen.getByTestId('sign-out'));

    await waitFor(() => {
      expect(screen.getByTestId('auth-user').props.children).toBe('none');
    });
    expect(mockedClearSession).toHaveBeenCalledTimes(1);
  });

  it('encerra a sessão quando o token expira em execução', async () => {
    jest.useFakeTimers();
    const response = createLoginResponse(
      new Date(Date.now() + 60_000).toISOString()
    );
    mockedLogin.mockResolvedValue(response);

    const screen = await render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await fireEvent.press(screen.getByTestId('sign-in'));
    await waitFor(() => {
      expect(screen.getByTestId('auth-user').props.children).toBe(user.email);
    });

    await act(async () => {
      await jest.advanceTimersByTimeAsync(60_000);
    });

    expect(screen.getByTestId('auth-user').props.children).toBe('none');
    expect(mockedClearSession).toHaveBeenCalled();
  });
});
