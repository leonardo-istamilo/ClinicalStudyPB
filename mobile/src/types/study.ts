
export type StudyStatus =
  | 'PLANEJAMENTO'
  | 'RECRUTAMENTO'
  | 'EXECUCAO'
  | 'ENCERRADO';

export interface Study {
  participantId: string;
  studyId: string;
  title: string;
  objective: string;
  studyStatus: StudyStatus;
  startDate: string;
  endDate: string;
  includedAt: string;
  withdrawn: boolean;
  withdrawnAt: string | null;
}

export type WithdrawalRequestStatus =
  | 'PENDENTE'
  | 'EFETIVADA'
  | 'REJEITADA';

export interface ParticipantWithdrawalRequestResponse {
  id: string;
  studyId: string;
  participantId: string;
  participantCode: string;
  reason: string | null;
  status: WithdrawalRequestStatus;
  requestedAt: string;
  requestedById: string;
  processedAt: string | null;
  processedById: string | null;
  cancelledVisits: number | null;
}

export interface StudyWithWithdrawalRequest extends Study {
  withdrawalRequest: ParticipantWithdrawalRequestResponse | null;
}
