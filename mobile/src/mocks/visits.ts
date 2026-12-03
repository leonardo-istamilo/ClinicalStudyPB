
import type { Visit } from '../types/visit';

export const mockUpcomingVisits: Visit[] = [
  {
    scheduledVisitId: 'visit-upcoming-1',
    studyId: 'study-1',
    studyTitle: 'Estudo Clínico de Diabetes',
    plannedVisitId: 'planned-visit-1',
    plannedVisitName: 'Consulta de acompanhamento',
    scheduledAt: '2027-01-12T13:30:00Z',
    status: 'AGENDADA',
  },
  {
    scheduledVisitId: 'visit-upcoming-2',
    studyId: 'study-1',
    studyTitle: 'Estudo Clínico de Diabetes',
    plannedVisitId: 'planned-visit-2',
    plannedVisitName: 'Avaliação clínica',
    scheduledAt: '2027-01-19T13:30:00Z',
    status: 'AGENDADA',
  },
];

export const mockVisitHistory: Visit[] = [
  {
    scheduledVisitId: 'visit-history-1',
    studyId: 'study-1',
    studyTitle: 'Estudo Clínico de Diabetes',
    plannedVisitId: 'planned-visit-3',
    plannedVisitName: 'Consulta inicial',
    scheduledAt: '2026-10-20T13:30:00Z',
    status: 'REALIZADA',
  },
  {
    scheduledVisitId: 'visit-history-2',
    studyId: 'study-1',
    studyTitle: 'Estudo Clínico de Diabetes',
    plannedVisitId: 'planned-visit-4',
    plannedVisitName: 'Avaliação anterior',
    scheduledAt: '2026-10-10T13:30:00Z',
    status: 'CANCELADA',
  },
];
