
import React from 'react';
import {
  fireEvent,
  render,
  waitFor,
  act,
  cleanup,
} from '@testing-library/react-native';

import LoginScreen from '../src/app/index';

import {
  AuthenticationError,
  mockLogin,
} from '../src/services/mockAuth';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

jest.mock('../src/services/mockAuth', () => ({
  ...jest.requireActual('../src/services/mockAuth'),
  mockLogin: jest.fn(),
}));

const mockedLogin =
  mockLogin as jest.MockedFunction<typeof mockLogin>;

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

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    expect(
      screen.getByText('Preencha o e-mail e a senha.')
    ).toBeTruthy();

    expect(mockedLogin).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('deve rejeitar e-mail inválido', async () => {
    const screen = await render(<LoginScreen />);

    await act(async () => {
      fireEvent.changeText(
        screen.getByTestId('login-email'),
        'email-invalido'
      );

      fireEvent.changeText(
        screen.getByTestId('login-password'),
        'senha123'
      );
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    expect(
      screen.getByText('Informe um e-mail válido.')
    ).toBeTruthy();

    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it('deve navegar com login válido', async () => {
    mockedLogin.mockResolvedValueOnce(undefined);

    const screen = await render(<LoginScreen />);

    await act(async () => {
      fireEvent.changeText(
        screen.getByTestId('login-email'),
        'participante@exemplo.com'
      );

      fireEvent.changeText(
        screen.getByTestId('login-password'),
        'senha123'
      );
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        '/(participant)/studies'
      );
    });

    expect(mockedLogin).toHaveBeenCalledWith(
      'participante@exemplo.com',
      'senha123'
    );
  });

  it('deve permanecer no login com credenciais inválidas', async () => {
    mockedLogin.mockRejectedValueOnce(
      new AuthenticationError('invalid_credentials')
    );

    const screen = await render(<LoginScreen />);

    await act(async () => {
      fireEvent.changeText(
        screen.getByTestId('login-email'),
        'errado@exemplo.com'
      );

      fireEvent.changeText(
        screen.getByTestId('login-password'),
        'senhaerrada'
      );
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    await waitFor(() => {
      expect(
        screen.getByText('E-mail ou senha incorretos.')
      ).toBeTruthy();
    });

    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('deve mostrar mensagem em caso de falha de rede', async () => {
    mockedLogin.mockRejectedValueOnce(
      new AuthenticationError('network')
    );

    const screen = await render(<LoginScreen />);

    await act(async () => {
      fireEvent.changeText(
        screen.getByTestId('login-email'),
        'rede@exemplo.com'
      );

      fireEvent.changeText(
        screen.getByTestId('login-password'),
        'senha123'
      );
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('login-button'));
    });

    await waitFor(() => {
      expect(
        screen.getByText(
          'Não foi possível conectar ao servidor. Tente novamente.'
        )
      ).toBeTruthy();
    });

    expect(mockReplace).not.toHaveBeenCalled();
  });
});
