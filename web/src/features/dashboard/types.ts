import type { ScheduledVisitStatus } from "../studies/visits/scheduling/types";

// RF21: indicadores agregados de acompanhamento de um estudo.
// Alinhado com StudyIndicatorsResponse do backend (report/StudyIndicatorsResponse.java).
export type CandidateIndicators = {
  total: number;
  // Chaves do enum CandidateStatus do backend; a tela aceita qualquer situação devolvida.
  byStatus: Record<string, number>;
};

export type ParticipantIndicators = {
  limit: number; // limite de participantes do estudo
  totalIncluded: number; // ativos + retirados
  active: number;
  withdrawn: number;
  remainingSlots: number;
  occupancyRate: number; // percentual (0 a 100) de vagas ocupadas por participantes ativos
};

export type VisitIndicators = {
  total: number;
  scheduled: number; // AGENDADA: ainda pendentes
  completed: number; // REALIZADA
  absent: number; // AUSENTE
  cancelled: number; // CANCELADA
  attendanceRate: number; // percentual de realizadas entre realizadas e ausentes
  byStatus: Record<ScheduledVisitStatus, number>;
};

export type StudyIndicators = {
  studyId: string;
  generatedAt: string; // ISO 8601
  candidates: CandidateIndicators;
  participants: ParticipantIndicators;
  visits: VisitIndicators;
};