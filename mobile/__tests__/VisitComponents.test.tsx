import React from 'react';
import {
  act,
  fireEvent,
  render,
} from '@testing-library/react-native';

import { VisitCard } from '../src/components/VisitCard';
import { VisitList } from '../src/components/VisitList';
import VisitsScreen from '../src/app/(participant)/visits';
import {
  mockUpcomingVisits,
  mockVisitHistory,
} from '../src/mocks/visits';
import { getMyVisits } from '../src/services/participantApi';
import type { MyVisitsResponse, Visit } from '../src/types/visit';

const mockToken = 'test-participant-token';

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
    signOut: jest.fn(),
    clearSessionError: jest.fn(),
  }),
}));

jest.mock('../src/services/participantApi', () => ({
  getMyVisits: jest.fn(),
}));

const mockGetMyVisits = jest.mocked(getMyVisits);

function visitsResponse(
  upcoming: Visit[] = mockUpcomingVisits,
  history: Visit[] = mockVisitHistory
): MyVisitsResponse {
  return { upcoming, history };
}

describe('Componentes de Minhas Visitas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetMyVisits.mockResolvedValue(visitsResponse());
  });

  it('renderiza os dados da visita, incluindo data, estudo e situação', async () => {
    const visit = mockUpcomingVisits[0];
    const formattedDate = new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(visit.scheduledAt));
    const screen = await render(<VisitCard visit={visit} />);

    expect(screen.getByText(visit.plannedVisitName)).toBeTruthy();
    expect(screen.getByText(`Data e horário: ${formattedDate}`)).toBeTruthy();
    expect(screen.getByText(`Estudo: ${visit.studyTitle}`)).toBeTruthy();
    expect(screen.getByText('Agendada')).toBeTruthy();
  });

  it('apresenta corretamente a situação de ausência', async () => {
    const absentVisit: Visit = {
      ...mockVisitHistory[0],
      scheduledVisitId: 'absent-visit',
      status: 'AUSENTE',
    };
    const screen = await render(<VisitCard visit={absentVisit} />);

    expect(screen.getByText('Ausente')).toBeTruthy();
  });

  it('renderiza a lista identificando cada agendamento pelo seu id', async () => {
    const screen = await render(
      <VisitList visits={mockUpcomingVisits} testID="test-visit-list" />
    );

    expect(screen.getByTestId('test-visit-list')).toBeTruthy();
    for (const visit of mockUpcomingVisits) {
      expect(
        screen.getByTestId(`visit-card-${visit.scheduledVisitId}`)
      ).toBeTruthy();
    }
  });

  it('separa próximas visitas do histórico retornado pela API', async () => {
    const screen = await render(<VisitsScreen />);

    expect(await screen.findByTestId('upcoming-visits')).toBeTruthy();
    expect(screen.getByTestId('visits-history')).toBeTruthy();
    expect(screen.getByText('Próximas visitas')).toBeTruthy();
    expect(screen.getByText('Histórico de visitas')).toBeTruthy();
    expect(
      screen.getByText(mockUpcomingVisits[0].plannedVisitName)
    ).toBeTruthy();
    expect(
      screen.getByText(mockVisitHistory[0].plannedVisitName)
    ).toBeTruthy();
    expect(mockGetMyVisits).toHaveBeenCalledWith(mockToken);
  });

  it('mostra carregamento enquanto aguarda a consulta', async () => {
    let resolveVisits!: (response: MyVisitsResponse) => void;
    mockGetMyVisits.mockReturnValue(
      new Promise(resolve => {
        resolveVisits = resolve;
      })
    );

    const screen = await render(<VisitsScreen />);

    expect(screen.getByTestId('visits-loading')).toBeTruthy();
    expect(screen.queryByTestId('upcoming-visits')).toBeNull();

    await act(async () => {
      resolveVisits(visitsResponse());
    });

    expect(await screen.findByTestId('upcoming-visits')).toBeTruthy();
  });

  it('mostra estado vazio quando não há próximas visitas nem histórico', async () => {
    mockGetMyVisits.mockResolvedValueOnce(visitsResponse([], []));

    const screen = await render(<VisitsScreen />);

    expect(
      await screen.findByText('Nenhuma visita encontrada')
    ).toBeTruthy();
    expect(screen.queryByTestId('upcoming-visits')).toBeNull();
    expect(screen.queryByTestId('visits-history')).toBeNull();
  });

  it('indica quando apenas uma das listas não possui visitas', async () => {
    mockGetMyVisits.mockResolvedValueOnce(
      visitsResponse([], mockVisitHistory)
    );

    const screen = await render(<VisitsScreen />);

    expect(
      await screen.findByText('Nenhuma próxima visita agendada.')
    ).toBeTruthy();
    expect(screen.getByTestId('visits-history')).toBeTruthy();
  });

  it('apresenta erro de rede e permite tentar novamente', async () => {
    mockGetMyVisits
      .mockRejectedValueOnce(
        new Error(
          'Não foi possível conectar à API. Verifique sua conexão e tente novamente.'
        )
      )
      .mockResolvedValueOnce(visitsResponse());

    const screen = await render(<VisitsScreen />);

    expect(
      await screen.findByText(
        'Não foi possível conectar à API. Verifique sua conexão e tente novamente.'
      )
    ).toBeTruthy();

    await fireEvent.press(screen.getByTestId('retry-button'));

    expect(await screen.findByTestId('upcoming-visits')).toBeTruthy();
    expect(mockGetMyVisits).toHaveBeenCalledTimes(2);
  });
});
