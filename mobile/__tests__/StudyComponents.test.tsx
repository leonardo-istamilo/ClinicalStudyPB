
import React from 'react';
import {
  act,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';
import { ApiNetworkError } from '../src/services/apiErrors';

import { StudyCard } from '../src/components/StudyCard';
import { StudyList } from '../src/components/StudyList';
import StudiesScreen from '../src/app/(participant)/studies';
import { mockStudies } from '../src/mocks/studies';
import {
  getMyStudies,
  getMyWithdrawalRequest,
} from '../src/services/participantApi';
import type { ParticipantWithdrawalRequestResponse } from '../src/types/study';

const mockReplace = jest.fn();
const mockSignOut = jest.fn();
const mockToken = 'test-participant-token';

// Simula o roteador para não navegar durante os testes.
jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
  useFocusEffect: (callback: () => void | (() => void)) => {
    const React = jest.requireActual('react') as typeof import('react');
    React.useEffect(callback, [callback]);
  },
}));

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({
    session: {
      token: mockToken,
      type: 'Bearer',
      expiresAt: '2027-01-01T00:00:00Z',
    },
    isLoading: false,
    sessionError: null,
    signIn: jest.fn(),
    signOut: mockSignOut,
    clearSessionError: jest.fn(),
  }),
}));

jest.mock('../src/services/participantApi', () => ({
  getMyStudies: jest.fn(),
  getMyWithdrawalRequest: jest.fn(),
}));

const mockGetMyStudies = jest.mocked(getMyStudies);
const mockGetMyWithdrawalRequest = jest.mocked(getMyWithdrawalRequest);

function withdrawalRequest(
  status: ParticipantWithdrawalRequestResponse['status']
): ParticipantWithdrawalRequestResponse {
  return {
    id: 'withdrawal-request-1',
    studyId: mockStudies[0].studyId,
    participantId: mockStudies[0].participantId,
    participantCode: 'P-001',
    reason: 'Decisão pessoal',
    status,
    requestedAt: '2026-12-01T10:00:00Z',
    requestedById: mockStudies[0].participantId,
    processedAt: status === 'PENDENTE' ? null : '2026-12-02T10:00:00Z',
    processedById: status === 'PENDENTE' ? null : 'coordinator-1',
    cancelledVisits: status === 'EFETIVADA' ? 2 : null,
  };
}

describe('Componentes de Estudos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSignOut.mockResolvedValue(undefined);
    mockGetMyStudies.mockResolvedValue(mockStudies);
    mockGetMyWithdrawalRequest.mockResolvedValue(null);
  });

  it('deve renderizar os dados do StudyCard', async () => {
    const { getByText } = await render(
      <StudyCard study={mockStudies[0]} />
    );

    expect(getByText(mockStudies[0].title)).toBeTruthy();
    expect(getByText('Em execução')).toBeTruthy();
    expect(getByText(mockStudies[0].objective)).toBeTruthy();
    expect(getByText('Período: 01/10/2026 a 01/10/2027')).toBeTruthy();
  });

  it('deve renderizar a lista de estudos', async () => {
    const { getByTestId } = await render(
      <StudyList studies={mockStudies} />
    );

    expect(getByTestId('studies-list')).toBeTruthy();
    expect(getByTestId(`study-card-${mockStudies[0].studyId}`)).toBeTruthy();
    expect(getByTestId(`study-card-${mockStudies[1].studyId}`)).toBeTruthy();
  });

  it('mostra carregamento enquanto consulta os estudos autenticados', async () => {
    let resolveStudies!: (studies: typeof mockStudies) => void;
    mockGetMyStudies.mockReturnValue(
      new Promise(resolve => {
        resolveStudies = resolve;
      })
    );

    const screen = await render(<StudiesScreen />);

    expect(screen.getByTestId('studies-loading')).toBeTruthy();
    expect(mockGetMyStudies).toHaveBeenCalledWith(mockToken);

    await act(async () => {
      resolveStudies(mockStudies);
    });
    expect(await screen.findByTestId('studies-list')).toBeTruthy();
  });

  it('mostra o estado vazio quando a API não retorna estudos', async () => {
    mockGetMyStudies.mockResolvedValueOnce([]);

    const screen = await render(<StudiesScreen />);

    expect(await screen.findByText('Nenhum estudo encontrado')).toBeTruthy();
    expect(screen.queryByTestId('studies-list')).toBeNull();
  });

  it('apresenta erro de rede e permite tentar novamente', async () => {
    mockGetMyStudies.mockRejectedValueOnce(new ApiNetworkError());

    const screen = await render(<StudiesScreen />);

    expect(
      await screen.findByText(
        'Não foi possível conectar à API. Verifique sua conexão e tente novamente.'
      )
    ).toBeTruthy();

    await fireEvent.press(screen.getByTestId('retry-button'));

    expect(await screen.findByTestId('studies-list')).toBeTruthy();
    expect(mockGetMyStudies).toHaveBeenCalledTimes(2);
  });

  it('informa quando o participante encerrou sua participação no estudo', async () => {
    const screen = await render(
      <StudyCard
        study={{
          ...mockStudies[0],
          withdrawn: true,
          withdrawnAt: '2026-11-15T09:00:00Z',
        }}
      />
    );

    expect(screen.getByText('Em execução')).toBeTruthy();
    expect(screen.getByText('Participação encerrada')).toBeTruthy();
  });

  it('deve permitir sair da conta', async () => {
    const screen = await render(<StudiesScreen />);
    await screen.findByTestId('studies-list');

    await fireEvent.press(screen.getByTestId('logout-button'));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1);
      expect(mockReplace).toHaveBeenCalledWith('/');
    });
  });

  it('apresenta a ação de retirada para estudo sem solicitação', async () => {
    const screen = await render(<StudiesScreen />);
    await screen.findByTestId('studies-list');

    expect(
      screen.getByTestId(`withdrawal-open-${mockStudies[0].studyId}`)
    ).toBeTruthy();
  });

  it('apresenta a solicitação pendente sem permitir duplicá-la', async () => {
    mockGetMyWithdrawalRequest.mockImplementation(async (_token, studyId) =>
      studyId === mockStudies[0].studyId
        ? withdrawalRequest('PENDENTE')
        : null
    );

    const screen = await render(<StudiesScreen />);

    expect(
      await screen.findByText('Solicitação de retirada pendente de análise.')
    ).toBeTruthy();
    expect(
      screen.queryByTestId(`withdrawal-open-${mockStudies[0].studyId}`)
    ).toBeNull();
  });

  it('permite novo pedido após rejeição e bloqueia o pedido efetivado', async () => {
    mockGetMyWithdrawalRequest.mockImplementation(async (_token, studyId) =>
      studyId === mockStudies[0].studyId
        ? withdrawalRequest('REJEITADA')
        : withdrawalRequest('EFETIVADA')
    );

    const screen = await render(<StudiesScreen />);

    expect(
      await screen.findByText('Solicitação de retirada rejeitada.')
    ).toBeTruthy();
    expect(screen.getByText('Retirada efetivada.')).toBeTruthy();
    expect(
      screen.getByTestId(`study-card-${mockStudies[1].studyId}`)
    ).toHaveTextContent(/Participação encerrada/);
    expect(
      screen.queryByTestId(`withdrawal-open-${mockStudies[0].studyId}`)
    ).toBeTruthy();
    expect(
      screen.queryByTestId(`withdrawal-open-${mockStudies[1].studyId}`)
    ).toBeNull();
  });

  it('bloqueia novo pedido após retirada direta mesmo com rejeição anterior', async () => {
    mockGetMyStudies.mockResolvedValue([{ ...mockStudies[0], withdrawn: true }]);
    mockGetMyWithdrawalRequest.mockResolvedValue(withdrawalRequest('REJEITADA'));
    const screen = await render(<StudiesScreen />);

    expect(await screen.findByText('Participação encerrada')).toBeTruthy();
    expect(screen.getByText('Solicitação de retirada rejeitada.')).toBeTruthy();
    expect(
      screen.queryByTestId(`withdrawal-open-${mockStudies[0].studyId}`)
    ).toBeNull();
  });
});
