import React from 'react';
import { Text } from 'react-native';
import { act, cleanup, render, waitFor } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { ParticipantRouteGuard } from '../src/auth/ParticipantRouteGuard';
import { apiRequest } from '../src/services/apiClient';
import { clearAuthSession } from '../src/services/authStorage';
import VisitsScreen from '../src/app/(participant)/visits';
import { mockUpcomingVisits } from '../src/mocks/visits';

const mockReplace = jest.fn();
const mockFocusCallbacks = new Set<() => void>();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useFocusEffect: (callback: () => void | (() => void)) => {
    const React = jest.requireActual('react') as typeof import('react');
    React.useEffect(() => {
      let dispose = callback();
      const focus = () => { dispose?.(); dispose = callback(); };
      mockFocusCallbacks.add(focus);
      return () => { dispose?.(); mockFocusCallbacks.delete(focus); };
    }, [callback]);
  },
}));
jest.mock('../src/services/authStorage', () => ({
  readAuthSession: jest.fn(async () => ({
    token: 'review89-token', type: 'Bearer',
    expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
  })),
  clearAuthSession: jest.fn(async () => {}),
  saveAuthSession: jest.fn(async () => {}),
  isAuthSessionExpired: (value: string) => Date.parse(value) <= Date.now(),
}));

function Probe() {
  const { session, sessionError } = useAuth();
  return <><Text testID="review-session">{session ? 'authenticated' : 'anonymous'}</Text><Text testID="review-error">{sessionError}</Text></>;
}
function App() {
  return <AuthProvider><Probe /><ParticipantRouteGuard><VisitsScreen /></ParticipantRouteGuard></AuthProvider>;
}
function response(status: number, body: unknown): Response {
  return { ok: status >= 200 && status < 300, status,
    json: jest.fn(async () => body) } as unknown as Response;
}
const originalFetch = globalThis.fetch;
let mockFetch: jest.Mock;
let mockRejected: boolean;
let mockHistorical: boolean;
let mockRequestStatus: 'PENDENTE' | 'APROVADA' | 'REJEITADA';
let mockHistoricalStatus: 'AGENDADA' | 'CANCELADA';
beforeEach(() => {
  jest.clearAllMocks();
  mockRejected = false;
  mockHistorical = false;
  mockRequestStatus = 'PENDENTE';
  mockHistoricalStatus = 'AGENDADA';
  mockFetch = jest.fn(async (input: string) => {
    const path = new URL(String(input)).pathname;
    if (path === '/api/auth/me') return response(200, {
      id: 'review-user', email: 'participante@clinicalstudypb.local',
      name: 'QA', role: 'PARTICIPANTE', active: true,
      createdAt: '2026-01-01T00:00:00Z',
    });
    if (mockRejected) return response(401, { message: 'Token expirado' });
    if (path === '/api/me/visits') return response(200, {
      upcoming: mockHistorical ? [] : [mockUpcomingVisits[0]],
      history: mockHistorical ? [{ ...mockUpcomingVisits[0], status: mockHistoricalStatus, scheduledAt: '2020-01-01T12:00:00Z' }] : [],
    });
    if (path === '/api/me/reschedule-requests') return response(200, [{
      id: 'request-1', scheduledVisitId: mockUpcomingVisits[0].scheduledVisitId,
      status: mockRequestStatus,
      requestedAt: '2026-01-01T00:00:00Z', proposedAt: '2030-01-01T12:00:00Z',
    }]);
    return response(404, {});
  });
  globalThis.fetch = mockFetch;
});
afterEach(async () => { await cleanup(); globalThis.fetch = originalFetch; });

test('401 durante uso deve encerrar a sessão e remover a área protegida', async () => {
  mockRejected = true;
  const screen = await render(<App />);
  await waitFor(() => expect(screen.getByTestId('review-error').props.children).toBe('Sua sessão expirou. Entre novamente.'));
  expect(screen.getByTestId('review-session').props.children).toBe('anonymous');
  expect(clearAuthSession).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Histórico de visitas')).toBeNull();
  expect(mockReplace).toHaveBeenCalledWith('/');
});

test('retornar à aba deve consultar a decisão atualizada do reagendamento', async () => {
  const screen = await render(<App />);
  await screen.findByText('Reagendamento: Pendente.');
  mockRequestStatus = 'APROVADA';
  await act(async () => { mockFocusCallbacks.forEach(focus => focus()); });
  expect(mockFetch.mock.calls.filter(([url]) => String(url).endsWith('/api/me/visits'))).toHaveLength(2);
  expect(await screen.findByText('Reagendamento: Aprovada.')).toBeTruthy();
});

test('solicitação pendente deve continuar visível após o horário original vencer', async () => {
  mockHistorical = true;
  const screen = await render(<App />);
  await screen.findByText(mockUpcomingVisits[0].plannedVisitName);
  expect(screen.queryByText('Reagendamento: Pendente.')).not.toBeNull();
  expect(screen.queryByTestId(`confirm-visit-${mockUpcomingVisits[0].scheduledVisitId}`)).toBeNull();
  expect(screen.queryByTestId(`open-reschedule-${mockUpcomingVisits[0].scheduledVisitId}`)).toBeNull();
});

test.each([
  ['APROVADA', 'Aprovada'],
  ['REJEITADA', 'Rejeitada'],
] as const)('mostra solicitação %s em visita cancelada, sem ações de presença ou reagendamento', async (status, label) => {
  mockHistorical = true;
  mockHistoricalStatus = 'CANCELADA';
  mockRequestStatus = status;
  const screen = await render(<App />);
  expect(await screen.findByText(`Reagendamento: ${label}.`)).toBeTruthy();
  expect(screen.getByText('Cancelada')).toBeTruthy();
  expect(screen.queryByTestId(`confirm-visit-${mockUpcomingVisits[0].scheduledVisitId}`)).toBeNull();
  expect(screen.queryByTestId(`open-reschedule-${mockUpcomingVisits[0].scheduledVisitId}`)).toBeNull();
});

test('401 atrasado de outro token não encerra a sessão atual', async () => {
  const screen = await render(<App />);
  await screen.findByText('Reagendamento: Pendente.');
  mockRejected = true;
  await act(async () => {
    await expect(apiRequest('/api/me/studies', { token: 'previous-token' })).rejects.toMatchObject({ status: 401 });
  });
  expect(screen.getByTestId('review-session').props.children).toBe('authenticated');
  expect(clearAuthSession).not.toHaveBeenCalled();
});

test('401 de login sem Bearer não invalida a sessão em uso', async () => {
  const screen = await render(<App />);
  await screen.findByText('Reagendamento: Pendente.');
  mockRejected = true;
  await act(async () => {
    await expect(apiRequest('/api/auth/login', { method: 'POST', body: { email: 'qa@example.test', password: 'wrong' } })).rejects.toMatchObject({ status: 401 });
  });
  expect(screen.getByTestId('review-session').props.children).toBe('authenticated');
  expect(clearAuthSession).not.toHaveBeenCalled();
});

test('401 simultâneos invalidam a sessão e limpam o armazenamento uma única vez', async () => {
  const screen = await render(<App />);
  await screen.findByText('Reagendamento: Pendente.');
  mockRejected = true;
  await act(async () => {
    await Promise.allSettled([
      apiRequest('/api/me/studies', { token: 'review89-token' }),
      apiRequest('/api/me/visits', { token: 'review89-token' }),
    ]);
  });
  expect(screen.getByTestId('review-session').props.children).toBe('anonymous');
  expect(clearAuthSession).toHaveBeenCalledTimes(1);
});

test('falha ao remover o token mantém a área protegida fechada e exibe o erro', async () => {
  const screen = await render(<App />);
  await screen.findByText('Reagendamento: Pendente.');
  jest.mocked(clearAuthSession).mockRejectedValueOnce(new Error('Falha ao limpar armazenamento'));
  mockRejected = true;
  await act(async () => {
    await expect(apiRequest('/api/me/studies', { token: 'review89-token' })).rejects.toMatchObject({ status: 401 });
  });
  expect(screen.getByTestId('review-session').props.children).toBe('anonymous');
  expect(screen.getByTestId('review-error').props.children).toBe('Falha ao limpar armazenamento');
  expect(screen.queryByText('Histórico de visitas')).toBeNull();
});

test('ignora consulta antiga ao sair e voltar à aba enquanto a resposta está pendente', async () => {
  const implementation = mockFetch.getMockImplementation()!;
  let releaseOldResponse: (value: Response) => void = () => {};
  let visitRequests = 0;
  mockFetch.mockImplementation((input: string) => {
    if (String(input).endsWith('/api/me/visits') && visitRequests++ === 0) {
      return new Promise<Response>(resolve => { releaseOldResponse = resolve; });
    }
    return implementation(input);
  });
  const screen = await render(<App />);
  await waitFor(() => expect(visitRequests).toBe(1));
  await act(async () => { mockFocusCallbacks.forEach(focus => focus()); });
  expect(await screen.findByText('Reagendamento: Pendente.')).toBeTruthy();
  await act(async () => { releaseOldResponse(response(200, { upcoming: [], history: [] })); });
  expect(screen.getByText('Reagendamento: Pendente.')).toBeTruthy();
  expect(screen.queryByText('Nenhuma visita encontrada')).toBeNull();
});
