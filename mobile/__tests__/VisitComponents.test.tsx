import React from 'react';
import {
  act,
  fireEvent,
  render,
} from '@testing-library/react-native';

import { VisitCard } from '../src/components/VisitCard';
import { VisitList } from '../src/components/VisitList';
import { VisitActions } from '../src/components/VisitActions';
import VisitsScreen from '../src/app/(participant)/visits';
import {
  mockUpcomingVisits,
  mockVisitHistory,
} from '../src/mocks/visits';
import {
  confirmMyVisit,
  getMyVisitConfirmation,
  getMyVisitRescheduleRequests,
  getMyVisits,
  requestMyVisitReschedule,
} from '../src/services/participantApi';
import type {
  MyVisitsResponse,
  Visit,
  VisitRescheduleRequestResponse,
  VisitWithAttendance,
} from '../src/types/visit';

const mockToken = 'test-participant-token';

jest.mock('expo-router', () => ({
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
    signOut: jest.fn(),
    clearSessionError: jest.fn(),
  }),
}));

jest.mock('../src/services/participantApi', () => ({
  confirmMyVisit: jest.fn(),
  getMyVisitConfirmation: jest.fn(),
  getMyVisitRescheduleRequests: jest.fn(),
  getMyVisits: jest.fn(),
  requestMyVisitReschedule: jest.fn(),
}));

const mockGetMyVisits = jest.mocked(getMyVisits);
const mockGetMyVisitConfirmation = jest.mocked(getMyVisitConfirmation);
const mockGetMyVisitRescheduleRequests = jest.mocked(
  getMyVisitRescheduleRequests
);
const mockConfirmMyVisit = jest.mocked(confirmMyVisit);
const mockRequestMyVisitReschedule = jest.mocked(requestMyVisitReschedule);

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
    mockGetMyVisitConfirmation.mockResolvedValue(null);
    mockGetMyVisitRescheduleRequests.mockResolvedValue([]);
    mockConfirmMyVisit.mockResolvedValue({
      id: 'confirmation-1',
      scheduledVisitId: mockUpcomingVisits[0].scheduledVisitId,
      studyId: mockUpcomingVisits[0].studyId,
      participantId: 'participant-1',
      note: null,
      confirmedAt: '2027-01-01T10:00:00Z',
      confirmedById: 'participant-1',
    });
    mockRequestMyVisitReschedule.mockResolvedValue({
      id: 'request-1',
      scheduledVisitId: mockUpcomingVisits[0].scheduledVisitId,
      studyId: mockUpcomingVisits[0].studyId,
      participantId: 'participant-1',
      participantCode: 'P-001',
      plannedVisitName: mockUpcomingVisits[0].plannedVisitName,
      currentScheduledAt: mockUpcomingVisits[0].scheduledAt,
      proposedAt: '2027-02-01T10:00:00Z',
      reason: null,
      status: 'PENDENTE',
      requestedAt: '2027-01-01T10:00:00Z',
      requestedById: 'participant-1',
      processedAt: null,
      processedById: null,
      decisionNote: null,
    });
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
    expect(mockGetMyVisitRescheduleRequests).toHaveBeenCalledWith(mockToken);
    expect(mockGetMyVisitConfirmation).toHaveBeenCalledWith(
      mockToken,
      mockUpcomingVisits[0].scheduledVisitId
    );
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

  it('exibe status da solicitação e impede operações conflitantes enquanto pendente', async () => {
    const request: VisitRescheduleRequestResponse = {
      id: 'request-1',
      scheduledVisitId: mockUpcomingVisits[0].scheduledVisitId,
      studyId: mockUpcomingVisits[0].studyId,
      participantId: 'participant-1',
      participantCode: 'P-001',
      plannedVisitName: mockUpcomingVisits[0].plannedVisitName,
      currentScheduledAt: mockUpcomingVisits[0].scheduledAt,
      proposedAt: '2027-02-01T10:00:00Z',
      reason: null,
      status: 'PENDENTE',
      requestedAt: '2027-01-01T10:00:00Z',
      requestedById: 'participant-1',
      processedAt: null,
      processedById: null,
      decisionNote: null,
    };
    const visit: VisitWithAttendance = {
      ...mockUpcomingVisits[0],
      confirmation: null,
      rescheduleRequest: request,
    };
    const screen = await render(
      <VisitActions
        visit={visit}
        busy={false}
        disabled={false}
        feedback={null}
        onConfirm={jest.fn()}
        onRequestReschedule={jest.fn()}
      />
    );

    expect(screen.getByText('Reagendamento: Pendente.')).toBeTruthy();
    expect(
      screen.queryByTestId(`confirm-visit-${visit.scheduledVisitId}`)
    ).toBeNull();
    expect(
      screen.queryByTestId(`open-reschedule-${visit.scheduledVisitId}`)
    ).toBeNull();
  });

  it('apresenta os status aprovados e rejeitados do reagendamento', async () => {
    const request: VisitRescheduleRequestResponse = {
      id: 'request-1',
      scheduledVisitId: mockUpcomingVisits[0].scheduledVisitId,
      studyId: mockUpcomingVisits[0].studyId,
      participantId: 'participant-1',
      participantCode: 'P-001',
      plannedVisitName: mockUpcomingVisits[0].plannedVisitName,
      currentScheduledAt: mockUpcomingVisits[0].scheduledAt,
      proposedAt: '2027-02-01T10:00:00Z',
      reason: null,
      status: 'APROVADA',
      requestedAt: '2027-01-01T10:00:00Z',
      requestedById: 'participant-1',
      processedAt: '2027-01-02T10:00:00Z',
      processedById: 'coordinator-1',
      decisionNote: 'Solicitação aprovada.',
    };
    const visit: VisitWithAttendance = {
      ...mockUpcomingVisits[0],
      confirmation: null,
      rescheduleRequest: request,
    };
    const screen = await render(
      <VisitActions
        visit={visit}
        busy={false}
        disabled={false}
        feedback={null}
        onConfirm={jest.fn()}
        onRequestReschedule={jest.fn()}
      />
    );

    expect(screen.getByText('Reagendamento: Aprovada.')).toBeTruthy();
    expect(screen.getByText('Observação: Solicitação aprovada.')).toBeTruthy();

    await screen.rerender(
      <VisitActions
        visit={{
          ...visit,
          rescheduleRequest: { ...request, status: 'REJEITADA' },
        }}
        busy={false}
        disabled={false}
        feedback={null}
        onConfirm={jest.fn()}
        onRequestReschedule={jest.fn()}
      />
    );

    expect(screen.getByText('Reagendamento: Rejeitada.')).toBeTruthy();
  });

  it('valida data e horário antes de enviar o pedido de reagendamento', async () => {
    const visit: VisitWithAttendance = {
      ...mockUpcomingVisits[0],
      confirmation: null,
      rescheduleRequest: null,
    };
    const onRequestReschedule = jest.fn();
    const screen = await render(
      <VisitActions
        visit={visit}
        busy={false}
        disabled={false}
        feedback={null}
        onConfirm={jest.fn()}
        onRequestReschedule={onRequestReschedule}
      />
    );

    await fireEvent.press(
      screen.getByTestId(`open-reschedule-${visit.scheduledVisitId}`)
    );
    await fireEvent.changeText(
      screen.getByTestId(`reschedule-date-${visit.scheduledVisitId}`),
      '31/02/2027'
    );
    await fireEvent.changeText(
      screen.getByTestId(`reschedule-time-${visit.scheduledVisitId}`),
      '10:00'
    );
    await fireEvent.press(
      screen.getByTestId(`submit-reschedule-${visit.scheduledVisitId}`)
    );

    expect(
      screen.getByText('Informe uma data e horário futuros válidos.')
    ).toBeTruthy();
    expect(onRequestReschedule).not.toHaveBeenCalled();
  });

  it('não envia confirmação quando a visita já passou', async () => {
    const visit: VisitWithAttendance = {
      ...mockUpcomingVisits[0],
      scheduledAt: '2020-01-01T10:00:00Z',
      confirmation: null,
      rescheduleRequest: null,
    };
    const onConfirm = jest.fn();
    const screen = await render(
      <VisitActions
        visit={visit}
        busy={false}
        disabled={false}
        feedback={null}
        onConfirm={onConfirm}
        onRequestReschedule={jest.fn()}
      />
    );

    await fireEvent.press(
      screen.getByTestId(`confirm-visit-${visit.scheduledVisitId}`)
    );

    expect(screen.getByText('Só é possível confirmar visitas futuras.')).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
