import {
  ApiHttpError,
  ApiNetworkError,
} from '../src/services/apiErrors';
import {
  getCurrentUser,
  login,
} from '../src/services/authApi';
import type {
  AuthUser,
  LoginResponse,
} from '../src/types/auth';

const user: AuthUser = {
  id: 'b6b52147-b42d-4c93-bceb-a932588c8f73',
  name: 'Demo PARTICIPANTE',
  email: 'participante@clinicalstudypb.local',
  role: 'PARTICIPANTE',
  active: true,
  createdAt: '2026-12-01T16:00:00Z',
};

const loginResponse: LoginResponse = {
  token: 'test-jwt-token',
  type: 'Bearer',
  expiresAt: '2026-12-01T20:00:00Z',
  user,
};

function mockResponse(
  status: number,
  body?: unknown
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe('authApi', () => {
  const originalFetch = globalThis.fetch;
  const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
  let fetchMock: jest.MockedFunction<typeof fetch>;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = 'http://localhost:8080';
    fetchMock = jest.fn();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalApiUrl === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    }
  });

  it('envia login e retorna a resposta tipada da API', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(200, loginResponse));

    await expect(
      login({
        email: user.email,
        password: 'Senha@123',
      })
    ).resolves.toEqual(loginResponse);

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/auth/login',
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        signal: undefined,
        body: JSON.stringify({
          email: user.email,
          password: 'Senha@123',
        }),
      }
    );
  });

  it('converte resposta 400 em erro de validação com mensagem do backend', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(400, { message: 'Dados inválidos' })
    );

    await expect(
      login({ email: 'invalido', password: '' })
    ).rejects.toMatchObject({
      name: 'ApiHttpError',
      status: 400,
      kind: 'validation',
      message: 'Dados inválidos',
    });
  });

  it('converte 401 do login em erro de credenciais inválidas', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(401, { message: 'Credenciais inválidas' })
    );

    await expect(
      login({ email: user.email, password: 'errada' })
    ).rejects.toMatchObject({
      name: 'ApiHttpError',
      status: 401,
      kind: 'unauthorized',
      message: 'E-mail ou senha inválidos.',
    });
  });

  it('envia token Bearer ao consultar o usuário autenticado', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(200, user));

    await expect(getCurrentUser(loginResponse.token)).resolves.toEqual(user);

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/auth/me',
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer test-jwt-token',
        },
        signal: undefined,
      }
    );
  });

  it('converte falha de rede em erro padronizado', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));

    await expect(
      login({ email: user.email, password: 'Senha@123' })
    ).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it('preserva cancelamento da requisição', async () => {
    const abortError = new Error('Aborted');
    abortError.name = 'AbortError';
    fetchMock.mockRejectedValueOnce(abortError);

    await expect(
      login({ email: user.email, password: 'Senha@123' })
    ).rejects.toBe(abortError);
  });
});
