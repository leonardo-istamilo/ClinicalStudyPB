
export type VisitStatus =
  | 'Agendada'
  | 'Realizada'
  | 'Cancelada';

export interface Visit {
  id: string;
  studyId: string;
  name: string;
  date: string;
  status: VisitStatus;
}
