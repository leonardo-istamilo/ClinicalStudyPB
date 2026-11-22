import type { VisitEvaluationResult } from "../visits/results/types";
import type { ScheduledVisitStatus } from "../visits/scheduling/types";

// RF15: histórico de acompanhamento de um participante.
// Sessão autenticada: vem pronto do backend (GET .../included-participants/{id}/history).
// Sessão demonstrativa: é montado a partir dos agendamentos e resultados em memória.
export type HistoryEntry = {
  scheduledVisitId: string;
  plannedVisitId: string;
  visitName: string;
  scheduledAt: string; // ISO 8601
  status: ScheduledVisitStatus;
  results: VisitEvaluationResult[]; // em ordem cronológica de registro
};

export type HistorySummary = {
  total: number;
  scheduled: number; // AGENDADA
  performed: number; // REALIZADA
  absent: number; // AUSENTE
  cancelled: number; // CANCELADA
  results: number; // resultados registrados no total
};

// Formato do ParticipantHistoryResponse do backend (visit/ParticipantHistoryResponse.java).
export type ParticipantHistoryVisitDto = {
  scheduledVisitId: string;
  plannedVisitId: string;
  plannedVisitName: string;
  scheduledAt: string;
  status: ScheduledVisitStatus;
  results: VisitEvaluationResult[];
};

export type ParticipantHistoryResponse = {
  participantId: string;
  studyId: string;
  visits: ParticipantHistoryVisitDto[];
};

// Filtros de consulta, aplicados no front sobre o histórico carregado (a API não filtra).
export type HistoryFilters = {
  status: ScheduledVisitStatus | "TODAS";
  from: string; // AAAA-MM-DD
  to: string; // AAAA-MM-DD
  search: string; // visita, atividade, resultado ou observação
};

export const emptyHistoryFilters: HistoryFilters = {
  status: "TODAS",
  from: "",
  to: "",
  search: "",
};