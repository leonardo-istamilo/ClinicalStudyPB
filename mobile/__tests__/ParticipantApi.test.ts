import {
  confirmMyVisit,
  getMyVisitConfirmation,
  getMyVisitRescheduleRequests,
  getMyStudies,
  getMyWithdrawalRequest,
  getMyVisits,
  requestMyWithdrawal,
  requestMyVisitReschedule,
} from '../src/services/participantApi';
import { mockStudies } from '../src/mocks/studies';
import {
  mockUpcomingVisits,
  mockVisitHistory,
} from '../src/mocks/visits';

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

  it('consulta próximas visitas e histórico com o token Bearer', async () => {
    const visits = {
      upcoming: mockUpcomingVisits,
      history: mockVisitHistory,
    };
    fetchMock.mockResolvedValueOnce(mockResponse(200, visits));

    await expect(getMyVisits('test-participant-token')).resolves.toEqual(
      visits
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/visits',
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

  it('retorna próximas visitas e histórico vazios quando não há agendamentos', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(200, { upcoming: [], history: [] })
    );

    await expect(getMyVisits('test-participant-token')).resolves.toEqual({
      upcoming: [],
      history: [],
    });
  });

  it('propaga resposta 401 ao consultar as visitas do participante', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(401, { message: 'Token inválido' })
    );

    await expect(getMyVisits('invalid-token')).rejects.toMatchObject({
      name: 'ApiHttpError',
      status: 401,
      kind: 'unauthorized',
    });
  });

  it('trata 404 na consulta de confirmação como ausência de confirmação', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(404, { message: 'Confirmação não encontrada' })
    );

    await expect(
      getMyVisitConfirmation('test-token', 'visit/one')
    ).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/visits/visit%2Fone/confirmation',
      expect.objectContaining({
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer test-token',
        },
      })
    );
  });

  it('propaga outros erros ao consultar a confirmação', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(503, { message: 'Indisponível' })
    );

    await expect(
      getMyVisitConfirmation('test-token', 'visit-1')
    ).rejects.toMatchObject({ status: 503, kind: 'server' });
  });

  it('confirma presença pelo endpoint autenticado da visita', async () => {
    const confirmation = {
      id: 'confirmation-1',
      scheduledVisitId: 'visit-1',
      confirmedAt: '2027-01-01T10:00:00Z',
    };
    fetchMock.mockResolvedValueOnce(mockResponse(201, confirmation));

    await expect(
      confirmMyVisit('test-token', 'visit-1')
    ).resolves.toEqual(confirmation);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/visits/visit-1/confirmation',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer test-token',
        },
      })
    );
  });

  it('envia data proposta e motivo ao solicitar reagendamento', async () => {
    const request = {
      id: 'request-1',
      scheduledVisitId: 'visit-1',
      proposedAt: '2027-01-20T13:30:00Z',
      status: 'PENDENTE',
    };
    fetchMock.mockResolvedValueOnce(mockResponse(201, request));

    await expect(
      requestMyVisitReschedule(
        'test-token',
        'visit-1',
        request.proposedAt,
        '  Conflito de agenda  '
      )
    ).resolves.toEqual(request);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/visits/visit-1/reschedule-requests',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: 'Bearer test-token',
        },
        body: JSON.stringify({
          proposedAt: request.proposedAt,
          reason: 'Conflito de agenda',
        }),
      })
    );
  });

  it('consulta as solicitações de reagendamento do participante', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(200, []));

    await expect(
      getMyVisitRescheduleRequests('test-token')
    ).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/reschedule-requests',
      expect.objectContaining({
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer test-token',
        },
      })
    );
  });

  it('consulta a solicitação de retirada do estudo com token Bearer', async () => {
    const request = {
      id: 'request-1',
      studyId: 'study-1',
      participantId: 'participant-1',
      participantCode: 'P-001',
      reason: null,
      status: 'PENDENTE',
      requestedAt: '2026-12-01T10:00:00Z',
      requestedById: 'participant-1',
      processedAt: null,
      processedById: null,
      cancelledVisits: null,
    };
    fetchMock.mockResolvedValueOnce(mockResponse(200, request));

    await expect(
      getMyWithdrawalRequest('test-token', 'study/1')
    ).resolves.toEqual(request);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/participant/studies/study%2F1/withdrawal-requests/me',
      expect.objectContaining({
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer test-token',
        },
      })
    );
  });

  it('trata 404 como ausência de solicitação de retirada', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(404, { message: 'Solicitação não encontrada' })
    );

    await expect(
      getMyWithdrawalRequest('test-token', 'study-1')
    ).resolves.toBeNull();
  });

  it('envia justificativa opcional ao solicitar retirada', async () => {
    const response = {
      id: 'request-1',
      studyId: 'study-1',
      status: 'PENDENTE',
    };
    fetchMock.mockResolvedValueOnce(mockResponse(201, response));

    await expect(
      requestMyWithdrawal('test-token', 'study-1', 'Decisão pessoal')
    ).resolves.toEqual(response);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/participant/studies/study-1/withdrawal-requests',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: 'Bearer test-token',
        },
        body: JSON.stringify({ reason: 'Decisão pessoal' }),
      })
    );
  });

  it('omite o corpo da solicitação de retirada quando não há justificativa', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(201, { id: 'request-1', status: 'PENDENTE' })
    );

    await requestMyWithdrawal('test-token', 'study-1', '  ');

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/participant/studies/study-1/withdrawal-requests',
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer test-token',
        },
        signal: undefined,
      }
    );
  });
});
