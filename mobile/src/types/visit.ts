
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

export interface VisitConfirmationResponse {
  id: string;
  scheduledVisitId: string;
  studyId: string;
  participantId: string;
  note: string | null;
  confirmedAt: string;
  confirmedById: string;
}

export type RescheduleRequestStatus =
  | 'PENDENTE'
  | 'APROVADA'
  | 'REJEITADA';

export interface VisitRescheduleRequestResponse {
  id: string;
  studyId: string;
  scheduledVisitId: string;
  participantId: string;
  participantCode: string;
  plannedVisitName: string;
  currentScheduledAt: string;
  proposedAt: string;
  reason: string | null;
  status: RescheduleRequestStatus;
  requestedAt: string;
  requestedById: string;
  processedAt: string | null;
  processedById: string | null;
  decisionNote: string | null;
}

export interface VisitWithReschedule extends Visit {
  rescheduleRequest: VisitRescheduleRequestResponse | null;
}

export interface VisitWithAttendance extends VisitWithReschedule {
  confirmation: VisitConfirmationResponse | null;
}
