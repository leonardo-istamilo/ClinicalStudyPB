import type { VisitEvaluationResult } from "../visits/results/types";
import type { ScheduledVisitStatus } from "../visits/scheduling/types";

// RF15: histórico de acompanhamento de um participante, montado no front a partir dos
// agendamentos (RF12/RF13) e dos resultados das avaliações (RF14).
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