
export type VisitStatus =
  | 'AGENDADA'
  | 'REALIZADA'
  | 'AUSENTE'
  | 'CANCELADA';

export interface Visit {
  scheduledVisitId: string;
  studyId: string;
  studyTitle: string;
  plannedVisitId: string;
  plannedVisitName: string;
  scheduledAt: string;
  status: VisitStatus;
}

export interface MyVisitsResponse {
  upcoming: Visit[];
  history: Visit[];
}
