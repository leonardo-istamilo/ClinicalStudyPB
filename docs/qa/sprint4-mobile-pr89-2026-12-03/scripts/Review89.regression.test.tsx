import React from 'react';
import { Text } from 'react-native';
import { act, cleanup, render } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { ParticipantRouteGuard } from '../src/auth/ParticipantRouteGuard';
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
  const { session } = useAuth();
  return <Text testID="review-session">{session ? 'authenticated' : 'anonymous'}</Text>;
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
let mockApproved: boolean;
beforeEach(() => {
  jest.clearAllMocks();
  mockRejected = false;
  mockHistorical = false;
  mockApproved = false;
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
      history: mockHistorical ? [{ ...mockUpcomingVisits[0], scheduledAt: '2020-01-01T12:00:00Z' }] : [],
    });
    if (path === '/api/me/reschedule-requests') return response(200, [{
      id: 'request-1', scheduledVisitId: mockUpcomingVisits[0].scheduledVisitId,
      status: mockApproved ? 'APROVADA' : 'PENDENTE',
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
  await screen.findByText('A requisição não foi autenticada. Entre novamente.');
  expect(screen.getByTestId('review-session').props.children).toBe('anonymous');
  expect(mockReplace).toHaveBeenCalledWith('/');
});

test('retornar à aba deve consultar a decisão atualizada do reagendamento', async () => {
  const screen = await render(<App />);
  await screen.findByText('Reagendamento: Pendente.');
  mockApproved = true;
  await act(async () => { mockFocusCallbacks.forEach(focus => focus()); });
  expect(mockFetch.mock.calls.filter(([url]) => String(url).endsWith('/api/me/visits'))).toHaveLength(2);
  expect(screen.getByText('Reagendamento: Aprovada.')).toBeTruthy();
});

test('solicitação pendente deve continuar visível após o horário original vencer', async () => {
  mockHistorical = true;
  const screen = await render(<App />);
  await screen.findByText(mockUpcomingVisits[0].plannedVisitName);
  expect(screen.queryByText('Reagendamento: Pendente.')).not.toBeNull();
});
