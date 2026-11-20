import type { ScheduledVisitStatus } from "../scheduling/types";

// RF14: resultados fictícios das atividades previstas, registrados por visita agendada.
// Alinhado com VisitEvaluationResultRequest/Response do backend (visit/*.java).
export type VisitEvaluationResult = {
  id: string;
  scheduledVisitId: string;
  visitActivityId: string;
  activityName: string;
  plannedVisitId: string;
  resultValue: string;
  notes: string; // a API devolve "" quando não informadas
  recordedAt: string; // ISO
};

// Corpo do POST (o id do agendamento vai no caminho da rota).
export type ResultInput = {
  visitActivityId: string;
  resultValue: string;
  notes?: string;
};

// Visita agendada realizada, como o formulário precisa vê-la: montada a partir dos
// agendamentos (RF12/RF13), dos participantes incluídos e das visitas previstas.
export type ScheduledVisitOption = {
  id: string; // id do agendamento
  studyId: string;
  plannedVisitId: string;
  plannedVisitName: string;
  participantName: string;
  scheduledAt: string; // ISO 8601
  status: ScheduledVisitStatus;
};

// O backend só aceita resultados para visitas agendadas com este status.
export const REALIZED_STATUS: ScheduledVisitStatus = "REALIZADA";