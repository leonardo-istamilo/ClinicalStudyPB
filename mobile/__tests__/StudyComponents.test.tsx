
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
import { getMyStudies } from '../src/services/participantApi';

const mockReplace = jest.fn();
const mockSignOut = jest.fn();
const mockToken = 'test-participant-token';

// Simula o roteador para não navegar durante os testes.
jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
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
}));

const mockGetMyStudies = jest.mocked(getMyStudies);

describe('Componentes de Estudos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSignOut.mockResolvedValue(undefined);
    mockGetMyStudies.mockResolvedValue(mockStudies);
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

  it('deve manter a área reservada para RF20', async () => {
    const { getByText } = await render(
      <StudiesScreen />
    );

    expect(
      getByText('Retirada voluntária (RF20)')
    ).toBeTruthy();
  });
});
