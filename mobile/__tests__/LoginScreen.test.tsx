import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';

import { AuthProvider } from '../src/auth/AuthContext';
import { ParticipantRouteGuard } from '../src/auth/ParticipantRouteGuard';
import StudiesScreen from '../src/app/(participant)/studies';
import LoginScreen from '../src/app/index';
import {
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
} from '../src/services/authStorage';
import type {
  AuthUser,
  LoginResponse,
} from '../src/types/auth';

const mockReplace = jest.fn();
const mockFetch = jest.fn();
const originalFetch = globalThis.fetch;

jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
  useFocusEffect: (callback: () => void | (() => void)) => {
    const React = jest.requireActual('react') as typeof import('react');
    React.useEffect(callback, [callback]);
  },
}));

jest.mock('../src/services/authStorage', () => ({
  clearAuthSession: jest.fn(),
  isAuthSessionExpired: (expiresAt: string) =>
    Date.parse(expiresAt) <= Date.now(),
  readAuthSession: jest.fn(),
  saveAuthSession: jest.fn(),
}));

jest.mock('../src/services/participantApi', () => ({
  getMyStudies: jest.fn().mockResolvedValue([]),
}));

const mockedReadSession =
  readAuthSession as jest.MockedFunction<typeof readAuthSession>;
const mockedSaveSession =
  saveAuthSession as jest.MockedFunction<typeof saveAuthSession>;
const mockedClearSession =
  clearAuthSession as jest.MockedFunction<typeof clearAuthSession>;

const user: AuthUser = {
  id: 'b6b52147-b42d-4c93-bceb-a932588c8f73',
  name: 'Demo PARTICIPANTE',
  email: 'participante@clinicalstudypb.local',
  role: 'PARTICIPANTE',
  active: true,
  createdAt: '2026-12-03T08:00:00Z',
};

function createLoginResponse(): LoginResponse {
  return {
    token: 'test-token',
    type: 'Bearer',
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    user,
  };
}

function mockJsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = mockFetch as typeof fetch;
    mockedReadSession.mockResolvedValue(null);
    mockedSaveSession.mockResolvedValue(undefined);
    mockedClearSession.mockResolvedValue(undefined);
  });

  afterEach(async () => {
    await cleanup();
    globalThis.fetch = originalFetch;
  });

  it('renderiza os campos do formulário', async () => {
    const screen = await render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>
    );

    expect(screen.getByText('ClinicalStudyPB')).toBeTruthy();
    expect(screen.getByTestId('login-email')).toBeTruthy();
    expect(screen.getByTestId('login-password')).toBeTruthy();
    expect(screen.getByTestId('login-button')).toBeTruthy();
  });

  it('não chama a API quando os campos estão vazios', async () => {
    const screen = await render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>
    );

    await fireEvent.press(screen.getByTestId('login-button'));

    expect(
      screen.getByText('Preencha o e-mail e a senha.')
    ).toBeTruthy();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('envia as credenciais à API e abre Meus Estudos após login válido', async () => {
    const response = createLoginResponse();
    mockFetch.mockResolvedValueOnce(mockJsonResponse(200, response));

    const screen = await render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>
    );

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      user.email
    );
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'Senha@123'
    );
    await fireEvent.press(screen.getByTestId('login-button'));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        '/(participant)/studies'
      );
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/login$/),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          email: user.email,
          password: 'Senha@123',
        }),
      })
    );
    expect(mockedSaveSession).toHaveBeenCalledWith({
      token: response.token,
      type: 'Bearer',
      expiresAt: response.expiresAt,
    });
  });

  it('exibe erro de credenciais inválidas retornado pela API', async () => {
    mockFetch.mockResolvedValueOnce(
      mockJsonResponse(401, { message: 'Credenciais inválidas' })
    );

    const screen = await render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>
    );

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      user.email
    );
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'senha-incorreta'
    );
    await fireEvent.press(screen.getByTestId('login-button'));

    expect(
      await screen.findByText('E-mail ou senha inválidos.')
    ).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
    expect(mockedSaveSession).not.toHaveBeenCalled();
  });

  it('exibe mensagem quando não consegue conectar à API', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network request failed'));

    const screen = await render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>
    );

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      user.email
    );
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'Senha@123'
    );
    await fireEvent.press(screen.getByTestId('login-button'));

    expect(
      await screen.findByText(
        'Não foi possível conectar à API. Verifique sua conexão e tente novamente.'
      )
    ).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('remove a sessão e bloqueia Meus Estudos após logout', async () => {
    const response = createLoginResponse();
    mockedReadSession.mockResolvedValue({
      token: response.token,
      type: 'Bearer',
      expiresAt: response.expiresAt,
    });
    mockFetch.mockResolvedValueOnce(mockJsonResponse(200, user));

    const screen = await render(
      <AuthProvider>
        <ParticipantRouteGuard>
          <StudiesScreen />
        </ParticipantRouteGuard>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Nenhum estudo encontrado')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('logout-button'));

    await waitFor(() => {
      expect(mockedClearSession).toHaveBeenCalledTimes(1);
      expect(mockReplace).toHaveBeenCalledWith('/');
    });
    expect(screen.queryByText('Nenhum estudo encontrado')).toBeNull();
  });

  it('rejeita e-mail com formato inválido sem chamar a API', async () => {
    const screen = await render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>
    );

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      'email-invalido'
    );
    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'Senha@123'
    );
    await fireEvent.press(screen.getByTestId('login-button'));

    expect(screen.getByText('Informe um e-mail válido.')).toBeTruthy();
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
