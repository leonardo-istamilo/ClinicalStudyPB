import React from 'react';
import {
  cleanup,
  render,
  waitFor,
} from '@testing-library/react-native';
import { Text } from 'react-native';

import { ParticipantRouteGuard } from '../src/auth/ParticipantRouteGuard';
import type { AuthSession } from '../src/auth/AuthContext';

const mockReplace = jest.fn();
let mockAuthState: {
  session: AuthSession | null;
  isLoading: boolean;
};

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useFocusEffect: (callback: () => void | (() => void)) => {
    const React = jest.requireActual('react') as typeof import('react');
    React.useEffect(callback, [callback]);
  },
}));

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuthState,
}));

const participantSession: AuthSession = {
  token: 'test-token',
  type: 'Bearer',
  expiresAt: '2026-12-03T12:00:00Z',
  user: {
    id: 'b6b52147-b42d-4c93-bceb-a932588c8f73',
    name: 'Demo PARTICIPANTE',
    email: 'participante@clinicalstudypb.local',
    role: 'PARTICIPANTE',
    active: true,
    createdAt: '2026-12-03T08:00:00Z',
  },
};

describe('ParticipantRouteGuard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthState = { session: null, isLoading: false };
  });

  afterEach(async () => {
    await cleanup();
  });

  it('não renderiza a área e redireciona quando não há sessão', async () => {
    const screen = await render(
      <ParticipantRouteGuard>
        <Text>Meus Estudos protegidos</Text>
      </ParticipantRouteGuard>
    );

    expect(screen.queryByText('Meus Estudos protegidos')).toBeNull();
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/');
    });
  });

  it('aguarda a restauração antes de decidir o acesso', async () => {
    mockAuthState = { session: null, isLoading: true };

    const screen = await render(
      <ParticipantRouteGuard>
        <Text>Meus Estudos protegidos</Text>
      </ParticipantRouteGuard>
    );

    expect(screen.getByTestId('session-loading')).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('renderiza a área somente para participante autenticado', async () => {
    mockAuthState = { session: participantSession, isLoading: false };

    const screen = await render(
      <ParticipantRouteGuard>
        <Text>Meus Estudos protegidos</Text>
      </ParticipantRouteGuard>
    );

    expect(screen.getByText('Meus Estudos protegidos')).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('redireciona ao perder a sessão depois de logout', async () => {
    mockAuthState = { session: participantSession, isLoading: false };
    const screen = await render(
      <ParticipantRouteGuard>
        <Text>Meus Estudos protegidos</Text>
      </ParticipantRouteGuard>
    );

    expect(screen.getByText('Meus Estudos protegidos')).toBeTruthy();
    mockAuthState = { session: null, isLoading: false };
    await screen.rerender(
      <ParticipantRouteGuard>
        <Text>Meus Estudos protegidos</Text>
      </ParticipantRouteGuard>
    );

    expect(screen.queryByText('Meus Estudos protegidos')).toBeNull();
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/');
    });
  });
});
