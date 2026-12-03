import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';

import VisitsScreen from '../src/app/(participant)/visits';
import type {
  VisitConfirmationResponse,
  VisitRescheduleRequestResponse,
} from '../src/types/visit';
import {
  mockUpcomingVisits,
  mockVisitHistory,
} from '../src/mocks/visits';

const mockToken = 'integration-participant-token';
const originalFetch = globalThis.fetch;
const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
let mockFetch: jest.MockedFunction<typeof fetch>;

let mockAuthState: {
  session: { token: string } | null;
};

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthState,
}));

jest.mock('expo-router', () => ({
  useFocusEffect: (callback: () => void | (() => void)) => {
    const React = jest.requireActual('react') as typeof import('react');
    React.useEffect(callback, [callback]);
  },
}));

function mockResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
}

function configureApi() {
  const confirmations = new Map<string, VisitConfirmationResponse>();
  const requests: VisitRescheduleRequestResponse[] = [];

  mockFetch.mockImplementation(async (input, init) => {
    const path = new URL(String(input)).pathname;
    const method = init?.method ?? 'GET';

    if (path === '/api/me/visits' && method === 'GET') {
      return mockResponse(200, {
        upcoming: mockUpcomingVisits,
        history: mockVisitHistory,
      });
    }

    if (path === '/api/me/reschedule-requests' && method === 'GET') {
      return mockResponse(200, requests);
    }

    const confirmationMatch =
      /^\/api\/me\/visits\/([^/]+)\/confirmation$/.exec(path);
    if (confirmationMatch) {
      const scheduledVisitId = decodeURIComponent(confirmationMatch[1]);
      if (method === 'GET') {
        const confirmation = confirmations.get(scheduledVisitId);
        return confirmation
          ? mockResponse(200, confirmation)
          : mockResponse(404, { message: 'Confirmação não encontrada' });
      }

      const confirmation: VisitConfirmationResponse = {
        id: `confirmation-${scheduledVisitId}`,
        scheduledVisitId,
        studyId: mockUpcomingVisits[0].studyId,
        participantId: 'participant-1',
        note: null,
        confirmedAt: new Date().toISOString(),
        confirmedById: 'participant-1',
      };
      confirmations.set(scheduledVisitId, confirmation);
      return mockResponse(201, confirmation);
    }

    const rescheduleMatch =
      /^\/api\/me\/visits\/([^/]+)\/reschedule-requests$/.exec(path);
    if (rescheduleMatch && method === 'POST') {
      const payload = JSON.parse(String(init?.body)) as {
        proposedAt: string;
        reason: string | null;
      };
      const scheduledVisitId = decodeURIComponent(rescheduleMatch[1]);
      const request: VisitRescheduleRequestResponse = {
        id: `request-${scheduledVisitId}`,
        scheduledVisitId,
        studyId: mockUpcomingVisits[0].studyId,
        participantId: 'participant-1',
        participantCode: 'P-001',
        plannedVisitName: mockUpcomingVisits[0].plannedVisitName,
        currentScheduledAt: mockUpcomingVisits[0].scheduledAt,
        proposedAt: payload.proposedAt,
        reason: payload.reason,
        status: 'PENDENTE',
        requestedAt: new Date().toISOString(),
        requestedById: 'participant-1',
        processedAt: null,
        processedById: null,
        decisionNote: null,
      };
      requests.unshift(request);
      return mockResponse(201, request);
    }

    return mockResponse(404, { message: 'Rota não encontrada' });
  });

  return { confirmations, requests };
}

function formatLocalDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

describe('Integração de Minhas Visitas com a API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.EXPO_PUBLIC_API_URL = 'http://localhost:8080';
    mockFetch = jest.fn();
    globalThis.fetch = mockFetch;
    mockAuthState = { session: { token: mockToken } };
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

  it('consulta a API autenticada e separa próximas visitas do histórico', async () => {
    configureApi();

    const screen = await render(<VisitsScreen />);

    expect(
      await screen.findByText(mockUpcomingVisits[0].plannedVisitName)
    ).toBeTruthy();
    expect(
      screen.getByText(mockVisitHistory[0].plannedVisitName)
    ).toBeTruthy();
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/visits',
      expect.objectContaining({
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
      })
    );
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/me/reschedule-requests',
      expect.objectContaining({
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
      })
    );
  });

  it('apresenta todos os status retornados pelo backend', async () => {
    configureApi();
    const absentVisit = {
      ...mockVisitHistory[0],
      scheduledVisitId: 'absent-visit',
      plannedVisitName: 'Visita com ausência',
      status: 'AUSENTE' as const,
    };
    const cancelledVisit = mockVisitHistory[1];
    mockFetch.mockImplementation(async input => {
      if (new URL(String(input)).pathname === '/api/me/visits') {
        return mockResponse(200, {
          upcoming: mockUpcomingVisits,
          history: [mockVisitHistory[0], absentVisit, cancelledVisit],
        });
      }
      const path = new URL(String(input)).pathname;
      return path === '/api/me/reschedule-requests'
        ? mockResponse(200, [])
        : mockResponse(404, { message: 'Confirmação não encontrada' });
    });

    const screen = await render(<VisitsScreen />);

    expect(await screen.findAllByText('Agendada')).toHaveLength(2);
    expect(screen.getByText('Realizada')).toBeTruthy();
    expect(screen.getByText('Ausente')).toBeTruthy();
    expect(screen.getByText('Cancelada')).toBeTruthy();
  });

  it('mostra o estado vazio quando o backend não retorna visitas', async () => {
    mockFetch.mockImplementation(async input => {
      return new URL(String(input)).pathname === '/api/me/visits'
        ? mockResponse(200, { upcoming: [], history: [] })
        : mockResponse(200, []);
    });

    const screen = await render(<VisitsScreen />);

    expect(
      await screen.findByText('Nenhuma visita encontrada')
    ).toBeTruthy();
    expect(screen.queryByTestId('upcoming-visits')).toBeNull();
    expect(screen.queryByTestId('visits-history')).toBeNull();
  });

  it('trata sessão ausente ou token rejeitado pela API', async () => {
    mockAuthState.session = null;
    const noSessionScreen = await render(<VisitsScreen />);

    expect(
      await noSessionScreen.findByText('Sua sessão expirou. Entre novamente.')
    ).toBeTruthy();
    expect(mockFetch).not.toHaveBeenCalled();

    await cleanup();
    mockAuthState = { session: { token: mockToken } };
    mockFetch.mockResolvedValue(
      mockResponse(401, { message: 'Token inválido' })
    );

    const rejectedTokenScreen = await render(<VisitsScreen />);

    expect(
      await rejectedTokenScreen.findByText(
        'A requisição não foi autenticada. Entre novamente.'
      )
    ).toBeTruthy();
    expect(mockFetch).toHaveBeenCalled();
  });

  it('mostra falha da API e permite repetir a consulta', async () => {
    let visitRequests = 0;
    mockFetch.mockImplementation(async input => {
      const path = new URL(String(input)).pathname;
      if (path === '/api/me/visits') {
        visitRequests += 1;
        return visitRequests === 1
          ? mockResponse(503, { message: 'Indisponível' })
          : mockResponse(200, {
              upcoming: mockUpcomingVisits,
              history: mockVisitHistory,
            });
      }
      return path === '/api/me/reschedule-requests'
        ? mockResponse(200, [])
        : mockResponse(404, { message: 'Confirmação não encontrada' });
    });

    const screen = await render(<VisitsScreen />);

    expect(
      await screen.findByText(
        'O servidor apresentou um problema. Tente novamente mais tarde.'
      )
    ).toBeTruthy();

    await fireEvent.press(screen.getByTestId('retry-button'));

    await waitFor(() => {
      expect(
        screen.getByTestId(
          `visit-card-${mockUpcomingVisits[0].scheduledVisitId}`
        )
      ).toBeTruthy();
    });
    expect(visitRequests).toBe(2);
  });

  it('confirma presença e atualiza o estado exibido após o sucesso', async () => {
    configureApi();
    const screen = await render(<VisitsScreen />);
    const visit = mockUpcomingVisits[0];

    await screen.findByTestId(`confirm-visit-${visit.scheduledVisitId}`);
    await fireEvent.press(
      screen.getByTestId(`confirm-visit-${visit.scheduledVisitId}`)
    );

    expect(
      await screen.findByText('Presença confirmada com sucesso.')
    ).toBeTruthy();
    expect(
      await screen.findByText(/^Presença confirmada em/)
    ).toBeTruthy();
    expect(mockFetch).toHaveBeenCalledWith(
      `http://localhost:8080/api/me/visits/${visit.scheduledVisitId}/confirmation`,
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
      })
    );
    expect(
      screen.queryByTestId(`confirm-visit-${visit.scheduledVisitId}`)
    ).toBeNull();
  });

  it('exibe erro da API quando a confirmação é rejeitada', async () => {
    mockFetch.mockImplementation(async (input, init) => {
      const path = new URL(String(input)).pathname;
      if (path === '/api/me/visits') {
        return mockResponse(200, {
          upcoming: mockUpcomingVisits,
          history: mockVisitHistory,
        });
      }
      if (path === '/api/me/reschedule-requests') {
        return mockResponse(200, []);
      }
      if (path.endsWith('/confirmation') && init?.method === 'POST') {
        return mockResponse(409, {
          message: 'A visita possui uma solicitação pendente.',
        });
      }
      return mockResponse(404, { message: 'Confirmação não encontrada' });
    });

    const screen = await render(<VisitsScreen />);
    const visit = mockUpcomingVisits[0];

    await screen.findByTestId(`confirm-visit-${visit.scheduledVisitId}`);
    await fireEvent.press(
      screen.getByTestId(`confirm-visit-${visit.scheduledVisitId}`)
    );

    expect(
      await screen.findByText('A visita possui uma solicitação pendente.')
    ).toBeTruthy();
    expect(
      screen.queryByText('Presença confirmada com sucesso.')
    ).toBeNull();
  });

  it('envia solicitação de reagendamento e exibe o status pendente', async () => {
    configureApi();
    const screen = await render(<VisitsScreen />);
    const visit = mockUpcomingVisits[0];
    const proposedDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    proposedDate.setHours(14, 30, 0, 0);

    await screen.findByTestId(`open-reschedule-${visit.scheduledVisitId}`);
    await fireEvent.press(
      screen.getByTestId(`open-reschedule-${visit.scheduledVisitId}`)
    );
    await fireEvent.changeText(
      screen.getByTestId(`reschedule-date-${visit.scheduledVisitId}`),
      formatLocalDate(proposedDate)
    );
    await fireEvent.changeText(
      screen.getByTestId(`reschedule-time-${visit.scheduledVisitId}`),
      '14:30'
    );
    await fireEvent.changeText(
      screen.getByTestId(`reschedule-reason-${visit.scheduledVisitId}`),
      'Conflito de agenda'
    );
    await fireEvent.press(
      screen.getByTestId(`submit-reschedule-${visit.scheduledVisitId}`)
    );

    expect(
      await screen.findByText('Solicitação de reagendamento enviada.')
    ).toBeTruthy();
    expect(
      await screen.findByText('Reagendamento: Pendente.')
    ).toBeTruthy();
    const postCall = mockFetch.mock.calls.find(
      ([input, init]) =>
        new URL(String(input)).pathname.endsWith('/reschedule-requests') &&
        init?.method === 'POST'
    );
    expect(postCall).toBeDefined();
    expect(JSON.parse(String(postCall?.[1]?.body))).toEqual({
      proposedAt: proposedDate.toISOString(),
      reason: 'Conflito de agenda',
    });
    expect(
      screen.queryByTestId(`confirm-visit-${visit.scheduledVisitId}`)
    ).toBeNull();
  });
});
