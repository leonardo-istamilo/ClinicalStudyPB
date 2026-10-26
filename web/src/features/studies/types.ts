// Alinhar com a entidade Study e os DTOs do backend quando a integração (#3309) for feita.
export type StudyStatus =
  | "PLANEJAMENTO"
  | "RECRUTAMENTO"
  | "EXECUCAO"
  | "ENCERRADO";

export type Study = {
  id: number;
  title: string;
  objective: string;
  researcher: string;
  startDate: string;
  endDate: string | null;
  maxParticipants: number;
  status: StudyStatus;
};