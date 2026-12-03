
import React from 'react';
import {
  fireEvent,
  render,
} from '@testing-library/react-native';

import { StudyCard } from '../src/components/StudyCard';
import { StudyList } from '../src/components/StudyList';
import StudiesScreen from '../src/app/(participant)/studies';
import { mockStudies } from '../src/mocks/studies';

const mockReplace = jest.fn();
const mockSignOut = jest.fn();

// Simula o roteador para não navegar durante os testes.
jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({
    session: null,
    isLoading: false,
    sessionError: null,
    signIn: jest.fn(),
    signOut: mockSignOut,
    clearSessionError: jest.fn(),
  }),
}));

describe('Componentes de Estudos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSignOut.mockResolvedValue(undefined);
  });

  it('deve renderizar os dados do StudyCard', async () => {
    const { getByText } = await render(
      <StudyCard study={mockStudies[0]} />
    );

    expect(getByText(mockStudies[0].title)).toBeTruthy();
    expect(getByText(mockStudies[0].status)).toBeTruthy();

    expect(
      getByText(`Código: ${mockStudies[0].code}`)
    ).toBeTruthy();
  });

  it('deve renderizar a lista de estudos', async () => {
    const { getByTestId } = await render(
      <StudyList studies={mockStudies} />
    );

    expect(getByTestId('studies-list')).toBeTruthy();
    expect(getByTestId('study-card-1')).toBeTruthy();
    expect(getByTestId('study-card-2')).toBeTruthy();
  });

  it('deve renderizar o estado de carregamento', async () => {
    const { getByTestId, getByText } = await render(
      <StudiesScreen />
    );

    await fireEvent.press(
      getByTestId('state-loading')
    );

    expect(
      getByText('Carregando estudos...')
    ).toBeTruthy();
  });

  it('deve renderizar o estado vazio', async () => {
    const { getByTestId, getByText } = await render(
      <StudiesScreen />
    );

    await fireEvent.press(
      getByTestId('state-empty')
    );

    expect(
      getByText('Nenhum estudo encontrado')
    ).toBeTruthy();
  });

  it('deve renderizar o estado de erro e tentar novamente', async () => {
    const { getByTestId, getByText } = await render(
      <StudiesScreen />
    );

    await fireEvent.press(
      getByTestId('state-error')
    );

    expect(
      getByText('Erro ao carregar estudos')
    ).toBeTruthy();

    await fireEvent.press(
      getByTestId('retry-button')
    );

    expect(
      getByTestId('studies-list')
    ).toBeTruthy();
  });

  it('deve permitir sair da conta', async () => {
    const { getByTestId } = await render(
      <StudiesScreen />
    );

    await fireEvent.press(
      getByTestId('logout-button')
    );

    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith('/');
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
