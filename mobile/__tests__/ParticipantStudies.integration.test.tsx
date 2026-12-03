import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';

import StudiesScreen from '../src/app/(participant)/studies';
import { mockStudies } from '../src/mocks/studies';

const mockReplace = jest.fn();
const mockToken = 'integration-participant-token';
const originalFetch = globalThis.fetch;
const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
let mockFetch: jest.MockedFunction<typeof fetch>;

let mockAuthState: {
  session: { token: string } | null;
  signOut: jest.Mock;
};

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthState,
}));

function mockResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe('Integração de Meus Estudos com a API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.EXPO_PUBLIC_API_URL = 'http://localhost:8080';
    mockFetch = jest.fn();
    globalThis.fetch = mockFetch;
    mockAuthState = {
      session: { token: mockToken },
      signOut: jest.fn().mockResolvedValue(undefined),
    };
  });

  afterEach(async () => {
    await cleanup();
    globalThis.fetch = originalFetch;
    if (originalApiUrl === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    }
  });

  it('consulta e apresenta os estudos usando o token da sessão', async () => {
    mockFetch.mockResolvedValueOnce(mockResponse(200, mockStudies));

    const screen = await render(<StudiesScreen />);

    expect(await screen.findByText(mockStudies[0].title)).toBeTruthy();
    expect(screen.getByText(mockStudies[0].objective)).toBeTruthy();
    expect(screen.getByText('Em execução')).toBeTruthy();
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/studies',
      expect.objectContaining({
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
      })
    );
  });

  it('mostra o estado vazio para uma resposta sem estudos', async () => {
    mockFetch.mockResolvedValueOnce(mockResponse(200, []));

    const screen = await render(<StudiesScreen />);

    expect(await screen.findByText('Nenhum estudo encontrado')).toBeTruthy();
    expect(screen.queryByTestId('studies-list')).toBeNull();
  });

  it('trata token rejeitado pela API como erro de autenticação', async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse(401, { message: 'Token inválido' })
    );

    const screen = await render(<StudiesScreen />);

    expect(
      await screen.findByText('A requisição não foi autenticada. Entre novamente.')
    ).toBeTruthy();
    expect(screen.queryByTestId('studies-list')).toBeNull();
  });

  it('não consulta a API sem token e apresenta estado de autenticação', async () => {
    mockAuthState.session = null;

    const screen = await render(<StudiesScreen />);

    expect(
      await screen.findByText('Sua sessão expirou. Entre novamente.')
    ).toBeTruthy();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('mostra falha de servidor e permite repetir a consulta', async () => {
    mockFetch
      .mockResolvedValueOnce(mockResponse(503, { message: 'Indisponível' }))
      .mockResolvedValueOnce(mockResponse(200, mockStudies));

    const screen = await render(<StudiesScreen />);

    expect(
      await screen.findByText(
        'O servidor apresentou um problema. Tente novamente mais tarde.'
      )
    ).toBeTruthy();

    await fireEvent.press(screen.getByTestId('retry-button'));

    await waitFor(() => {
      expect(screen.getByTestId('study-card-' + mockStudies[0].studyId)).toBeTruthy();
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
