
import type { Visit } from '../types/visit';

export const mockUpcomingVisits: Visit[] = [
  {
    id: '1',
    studyId: '1',
    name: 'Consulta de acompanhamento',
    date: '2026-11-12',
    status: 'Agendada',
  },
  {
    id: '2',
    studyId: '1',
    name: 'Avaliação clínica',
    date: '2026-11-19',
    status: 'Agendada',
  },
];

export const mockVisitHistory: Visit[] = [
  {
    id: '3',
    studyId: '1',
    name: 'Consulta inicial',
    date: '2026-10-20',
    status: 'Realizada',
  },
  {
    id: '4',
    studyId: '1',
    name: 'Avaliação anterior',
    date: '2026-10-10',
    status: 'Cancelada',
  },
];
