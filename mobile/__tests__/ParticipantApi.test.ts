import { getMyStudies } from '../src/services/participantApi';
import { mockStudies } from '../src/mocks/studies';

function mockResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe('participantApi', () => {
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

  it('consulta estudos do participante com token Bearer e retorna a lista da API', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(200, mockStudies));

    await expect(getMyStudies('test-participant-token')).resolves.toEqual(
      mockStudies
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/studies',
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer test-participant-token',
        },
        signal: undefined,
      }
    );
  });

  it('retorna uma lista vazia quando o participante não possui vínculos', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(200, []));

    await expect(getMyStudies('test-participant-token')).resolves.toEqual([]);
  });
});
