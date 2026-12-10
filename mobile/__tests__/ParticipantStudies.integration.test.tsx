import React from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
} from '@testing-library/react-native';

import StudiesScreen from '../src/app/(participant)/studies';
import { mockStudies } from '../src/mocks/studies';
import type { ParticipantWithdrawalRequestResponse } from '../src/types/study';

const mockReplace = jest.fn();
const mockToken = 'integration-participant-token';
const originalFetch = globalThis.fetch;
const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
let mockFetch: jest.MockedFunction<typeof fetch>;
let mockRefocus: () => void = () => {};
let mockAuthState: {
  session: { token: string } | null;
  signOut: jest.Mock;
};

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useFocusEffect: (callback: () => void | (() => void)) => {
    const React = jest.requireActual('react') as typeof import('react');
    React.useEffect(() => {
      let cleanupFocus = callback();
      const refocus = () => {
        cleanupFocus?.();
        cleanupFocus = callback();
      };
      mockRefocus = refocus;

      return () => {
        cleanupFocus?.();
        if (mockRefocus === refocus) mockRefocus = () => {};
      };
    }, [callback]);
  },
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

function configureApi(options?: {
  studiesResponse?: (requestNumber: number) => Response;
  rejectWithdrawal?: boolean;
}) {
  const requests = new Map<string, ParticipantWithdrawalRequestResponse>();
  let studyRequestNumber = 0;

  mockFetch.mockImplementation(async (input, init) => {
    const path = new URL(String(input)).pathname;
    const method = init?.method ?? 'GET';

    if (path === '/api/me/studies' && method === 'GET') {
      const requestNumber = studyRequestNumber++;
      return (
        options?.studiesResponse?.(requestNumber) ??
        mockResponse(200, mockStudies)
      );
    }

    const requestMatch =
      /^\/api\/participant\/studies\/([^/]+)\/withdrawal-requests(?:\/me)?$/.exec(
        path
      );
    if (requestMatch && method === 'GET' && path.endsWith('/me')) {
      const request = requests.get(decodeURIComponent(requestMatch[1]));
      return request
        ? mockResponse(200, request)
        : mockResponse(404, { message: 'Solicitação não encontrada' });
    }

    if (requestMatch && method === 'POST' && !path.endsWith('/me')) {
      if (options?.rejectWithdrawal) {
        return mockResponse(409, {
          message: 'Já existe uma solicitação de retirada para este estudo.',
        });
      }

      const studyId = decodeURIComponent(requestMatch[1]);
      const payload = init?.body
        ? (JSON.parse(String(init.body)) as { reason?: string })
        : {};
      const request: ParticipantWithdrawalRequestResponse = {
        id: `withdrawal-${studyId}`,
        studyId,
        participantId: mockStudies[0].participantId,
        participantCode: 'P-001',
        reason: payload.reason ?? null,
        status: 'PENDENTE',
        requestedAt: new Date().toISOString(),
        requestedById: mockStudies[0].participantId,
        processedAt: null,
        processedById: null,
        cancelledVisits: null,
      };
      requests.set(studyId, request);
      return mockResponse(201, request);
    }

    return mockResponse(404, { message: 'Rota não encontrada' });
  });

  return requests;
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

  it('consulta estudos e solicitações de retirada com o token da sessão', async () => {
    configureApi();

    const screen = await render(<StudiesScreen />);

    expect(await screen.findByText(mockStudies[0].title)).toBeTruthy();
    expect(screen.getByText(mockStudies[0].objective)).toBeTruthy();
    expect(
      screen.getByTestId(`withdrawal-open-${mockStudies[0].studyId}`)
    ).toBeTruthy();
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
    expect(mockFetch).toHaveBeenCalledWith(
      `http://localhost:8080/api/participant/studies/${mockStudies[0].studyId}/withdrawal-requests/me`,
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
      await screen.findByText(
        'A requisição não foi autenticada. Entre novamente.'
      )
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
    configureApi({
      studiesResponse: requestNumber =>
        requestNumber === 0
          ? mockResponse(503, { message: 'Indisponível' })
          : mockResponse(200, mockStudies),
    });

    const screen = await render(<StudiesScreen />);

    expect(
      await screen.findByText(
        'O servidor apresentou um problema. Tente novamente mais tarde.'
      )
    ).toBeTruthy();

    await fireEvent.press(screen.getByTestId('retry-button'));

    expect(
      await screen.findByTestId(`study-card-${mockStudies[0].studyId}`)
    ).toBeTruthy();
  });

  it('confirma no diálogo e envia a justificativa opcional à API', async () => {
    configureApi();

    const screen = await render(<StudiesScreen />);
    const study = mockStudies[0];

    await screen.findByTestId(`withdrawal-open-${study.studyId}`);
    await fireEvent.press(
      screen.getByTestId(`withdrawal-open-${study.studyId}`)
    );
    expect(
      mockFetch.mock.calls.some(
        ([, init]) => init?.method === 'POST'
      )
    ).toBe(false);
    expect(
      screen.getByText(/A retirada depende da análise da equipe do estudo/)
    ).toBeTruthy();
    await fireEvent.changeText(
      screen.getByTestId(`withdrawal-reason-${study.studyId}`),
      'Decisão pessoal'
    );
    await fireEvent.press(
      screen.getByTestId(`withdrawal-submit-${study.studyId}`)
    );

    expect(
      await screen.findByText(
        'Solicitação de retirada pendente de análise.'
      )
    ).toBeTruthy();
    expect(
      await screen.findByText('Solicitação enviada com sucesso.')
    ).toBeTruthy();
    expect(mockFetch).toHaveBeenCalledWith(
      `http://localhost:8080/api/participant/studies/${study.studyId}/withdrawal-requests`,
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
        body: JSON.stringify({ reason: 'Decisão pessoal' }),
      })
    );
    expect(
      screen.queryByTestId(`withdrawal-open-${study.studyId}`)
    ).toBeNull();
  });

  it('exibe a rejeição ao voltar e permite enviar nova solicitação', async () => {
    const requests = configureApi();
    const screen = await render(<StudiesScreen />);
    const study = mockStudies[0];
    await screen.findByTestId(`withdrawal-open-${study.studyId}`);

    requests.set(study.studyId, {
      id: 'withdrawal-processed',
      studyId: study.studyId,
      participantId: study.participantId,
      participantCode: 'P-001',
      reason: null,
      status: 'REJEITADA',
      requestedAt: '2026-12-01T10:00:00Z',
      requestedById: study.participantId,
      processedAt: '2026-12-02T10:00:00Z',
      processedById: 'coordinator-1',
      cancelledVisits: null,
    });

    await act(async () => {
      mockRefocus();
    });

    expect(
      await screen.findByText('Solicitação de retirada rejeitada.')
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`withdrawal-open-${study.studyId}`));
    await fireEvent.press(screen.getByTestId(`withdrawal-submit-${study.studyId}`));
    expect(
      await screen.findByText('Solicitação de retirada pendente de análise.')
    ).toBeTruthy();
    expect(requests.get(study.studyId)?.id).not.toBe('withdrawal-processed');
    expect(
      screen.queryByTestId(`withdrawal-open-${study.studyId}`)
    ).toBeNull();
  });

  it('mantém o diálogo aberto e mostra o erro se a API rejeitar a solicitação', async () => {
    configureApi({ rejectWithdrawal: true });

    const screen = await render(<StudiesScreen />);
    const study = mockStudies[0];

    await screen.findByTestId(`withdrawal-open-${study.studyId}`);
    await fireEvent.press(
      screen.getByTestId(`withdrawal-open-${study.studyId}`)
    );
    await fireEvent.press(
      screen.getByTestId(`withdrawal-submit-${study.studyId}`)
    );

    expect(
      await screen.findByText(
        'Já existe uma solicitação de retirada para este estudo.'
      )
    ).toBeTruthy();
    expect(screen.getByTestId(`withdrawal-reason-${study.studyId}`)).toBeTruthy();
  });
});
