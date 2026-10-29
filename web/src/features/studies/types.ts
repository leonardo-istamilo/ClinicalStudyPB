// Alinhar com a entidade Study e os DTOs do backend quando a integração (#3309) for feita.
export type StudyStatus =
  | "PLANEJAMENTO"
  | "RECRUTAMENTO"
  | "EXECUCAO"
  | "ENCERRADO";

export type Study = {
  id: string;
  title: string;
  objective: string;
  responsible: { id: string; name: string };
  startDate: string;
  endDate: string;
  participantLimit: number;
  status: StudyStatus;
  createdAt?: string;
};

export type ResponsibleOption = { id: string; name: string };
 
// Corpo do POST/PUT. O status não é enviado: o estudo nasce em PLANEJAMENTO e o
// PUT não o altera (o gerenciamento de estados é o RF07).
export type StudyRequest = {
  title: string;
  objective: string;
  responsibleId: string;
  startDate: string;
  endDate: string;
  participantLimit: number;
};