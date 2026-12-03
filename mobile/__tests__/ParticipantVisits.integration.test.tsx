import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';

import VisitsScreen from '../src/app/(participant)/visits';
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

function mockResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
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
    mockFetch.mockResolvedValueOnce(
      mockResponse(200, {
        upcoming: mockUpcomingVisits,
        history: mockVisitHistory,
      })
    );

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
  });

  it('apresenta todos os status retornados pelo backend', async () => {
    const absentVisit = {
      ...mockVisitHistory[0],
      scheduledVisitId: 'absent-visit',
      plannedVisitName: 'Visita com ausência',
      status: 'AUSENTE' as const,
    };
    const cancelledVisit = mockVisitHistory[1];
    mockFetch.mockResolvedValueOnce(
      mockResponse(200, {
        upcoming: mockUpcomingVisits,
        history: [mockVisitHistory[0], absentVisit, cancelledVisit],
      })
    );

    const screen = await render(<VisitsScreen />);

    expect(await screen.findAllByText('Agendada')).toHaveLength(2);
    expect(screen.getByText('Realizada')).toBeTruthy();
    expect(screen.getByText('Ausente')).toBeTruthy();
    expect(screen.getByText('Cancelada')).toBeTruthy();
  });

  it('mostra o estado vazio quando o backend não retorna visitas', async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse(200, { upcoming: [], history: [] })
    );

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
    mockFetch.mockResolvedValueOnce(
      mockResponse(401, { message: 'Token inválido' })
    );

    const rejectedTokenScreen = await render(<VisitsScreen />);

    expect(
      await rejectedTokenScreen.findByText(
        'A requisição não foi autenticada. Entre novamente.'
      )
    ).toBeTruthy();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('mostra falha da API e permite repetir a consulta', async () => {
    mockFetch
      .mockResolvedValueOnce(mockResponse(503, { message: 'Indisponível' }))
      .mockResolvedValueOnce(
        mockResponse(200, {
          upcoming: mockUpcomingVisits,
          history: mockVisitHistory,
        })
      );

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
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
