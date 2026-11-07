
export type StudyStatus =
  | 'Em andamento'
  | 'Concluído'
  | 'Suspenso';

export interface Study {
  id: string;
  title: string;
  code: string;
  status: StudyStatus;
  description: string;
}
