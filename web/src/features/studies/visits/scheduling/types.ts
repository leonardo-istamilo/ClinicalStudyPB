// RF12 / Task #3840: agendamento individual de visitas.
// Formato alinhado ao ScheduledVisitResponse do backend (task #3841).
export type ScheduledVisitStatus = "AGENDADA" | "REALIZADA" | "AUSENTE" | "CANCELADA";

export type ScheduledVisit = {
  id: string;
  studyId: string;
  includedParticipantId: string;
  plannedVisitId: string;
  plannedVisitName?: string; // devolvido pela API; ajuda quando a visita prevista não está carregada
  scheduledAt: string; // ISO 8601 em UTC
  status: ScheduledVisitStatus;
  createdAt?: string;
};

export type ScheduleVisitInput = {
  includedParticipantId: string;
  plannedVisitId: string;
  scheduledAt: string;
};

/** Participante incluído, já com nome do candidato para exibição. */
export type SchedulableParticipant = {
  id: string; // id do participante incluído (em modo demo, o id do candidato)
  candidateId: string;
  name: string;
  code: string;
  includedAt: string;
  /** RF16: data/hora da retirada (API ou registro local da sessão); nulo se ativo. */
  withdrawnAt?: string | null;
};

export const statusLabels: Record<ScheduledVisitStatus, string> = {
  AGENDADA: "Agendada",
  REALIZADA: "Realizada",
  AUSENTE: "Ausente",
  CANCELADA: "Cancelada",
};

// RF13 / Task #3863: a partir de AGENDADA o coordenador registra a situação final.
// REALIZADA, AUSENTE e CANCELADA são finais nesta interface (a API valida de novo na #3867).
export const statusTransitions: Record<ScheduledVisitStatus, ScheduledVisitStatus[]> = {
  AGENDADA: ["REALIZADA", "AUSENTE", "CANCELADA"],
  REALIZADA: [],
  AUSENTE: [],
  CANCELADA: [],
};

export function getAllowedStatusTargets(status: ScheduledVisitStatus): ScheduledVisitStatus[] {
  return statusTransitions[status];
}

export const statusActionLabels: Record<Exclude<ScheduledVisitStatus, "AGENDADA">, string> = {
  REALIZADA: "Registrar realização",
  AUSENTE: "Registrar ausência",
  CANCELADA: "Cancelar visita",
};

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
