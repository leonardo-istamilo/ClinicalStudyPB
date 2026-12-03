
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
