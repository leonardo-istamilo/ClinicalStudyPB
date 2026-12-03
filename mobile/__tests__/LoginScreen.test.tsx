
import React from 'react';
import {
  fireEvent,
  render,
  waitFor,
  cleanup,
} from '@testing-library/react-native';

import LoginScreen from '../src/app/index';
import { ApiHttpError, ApiNetworkError } from '../src/services/apiErrors';
import type { LoginResponse } from '../src/types/auth';

const mockReplace = jest.fn();
const mockSignIn = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({
    session: null,
    isLoading: false,
    sessionError: null,
    signIn: mockSignIn,
    signOut: jest.fn(),
    clearSessionError: jest.fn(),
  }),
}));

const loginResponse: LoginResponse = {
  token: 'test-token',
  type: 'Bearer',
  expiresAt: '2026-12-03T12:00:00Z',
  user: {
    id: 'b6b52147-b42d-4c93-bceb-a932588c8f73',
    name: 'Demo PARTICIPANTE',
    email: 'participante@clinicalstudypb.local',
    role: 'PARTICIPANTE',
    active: true,
    createdAt: '2026-12-03T08:00:00Z',
  },
};

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await cleanup();
  });

  it('deve renderizar os campos de login', async () => {
    const screen = await render(<LoginScreen />);

    expect(screen.getByText('ClinicalStudyPB')).toBeTruthy();
    expect(screen.getByTestId('login-email')).toBeTruthy();
    expect(screen.getByTestId('login-password')).toBeTruthy();
    expect(screen.getByTestId('login-button')).toBeTruthy();
  });

  it('deve exigir e-mail e senha', async () => {
    const screen = await render(<LoginScreen />);

    await fireEvent.press(screen.getByTestId('login-button'));

    expect(
      screen.getByText('Preencha o e-mail e a senha.')
    ).toBeTruthy();

    expect(mockSignIn).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('deve rejeitar e-mail inválido', async () => {
    const screen = await render(<LoginScreen />);

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      'email-invalido'
    );

    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'senha123'
    );

    await fireEvent.press(screen.getByTestId('login-button'));

    expect(
      screen.getByText('Informe um e-mail válido.')
    ).toBeTruthy();

    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('deve navegar com login válido', async () => {
    mockSignIn.mockResolvedValueOnce(loginResponse);

    const screen = await render(<LoginScreen />);

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      'participante@clinicalstudypb.local'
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

    expect(mockSignIn).toHaveBeenCalledWith(
      {
        email: 'participante@clinicalstudypb.local',
        password: 'Senha@123',
      }
    );
  });

  it('deve permanecer no login com credenciais inválidas', async () => {
    mockSignIn.mockRejectedValueOnce(
      new ApiHttpError(401, 'E-mail ou senha inválidos.')
    );

    const screen = await render(<LoginScreen />);

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      'participante@clinicalstudypb.local'
    );

    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'senha-incorreta'
    );

    await fireEvent.press(screen.getByTestId('login-button'));

    await waitFor(() => {
      expect(
        screen.getByText('E-mail ou senha inválidos.')
      ).toBeTruthy();
    });

    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('deve mostrar mensagem em caso de falha de rede', async () => {
    mockSignIn.mockRejectedValueOnce(new ApiNetworkError());

    const screen = await render(<LoginScreen />);

    await fireEvent.changeText(
      screen.getByTestId('login-email'),
      'participante@clinicalstudypb.local'
    );

    await fireEvent.changeText(
      screen.getByTestId('login-password'),
      'Senha@123'
    );

    await fireEvent.press(screen.getByTestId('login-button'));

    await waitFor(() => {
      expect(
        screen.getByText(
          'Não foi possível conectar à API. Verifique sua conexão e tente novamente.'
        )
      ).toBeTruthy();
    });

    expect(mockReplace).not.toHaveBeenCalled();
  });
});
