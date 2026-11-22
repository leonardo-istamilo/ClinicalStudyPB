import type { PlannedVisit } from "../visits/types";
import type { VisitEvaluationResult } from "../visits/results/types";
import type { ScheduledVisit } from "../visits/scheduling/types";
import type { HistoryEntry, HistorySummary, ParticipantHistoryResponse } from "./types";

function time(iso: string): number {
  const value = new Date(iso).getTime();
  return Number.isNaN(value) ? 0 : value;
}

function sortResults(results: readonly VisitEvaluationResult[]): VisitEvaluationResult[] {
  return [...results].sort(
    (a, b) => time(a.recordedAt) - time(b.recordedAt) || a.id.localeCompare(b.id),
  );
}

function sortEntries(entries: HistoryEntry[]): HistoryEntry[] {
  return entries.sort(
    (a, b) =>
      time(a.scheduledAt) - time(b.scheduledAt) ||
      a.scheduledVisitId.localeCompare(b.scheduledVisitId),
  );
}

export function summarizeHistory(entries: readonly HistoryEntry[]): HistorySummary {
  return {
    total: entries.length,
    scheduled: entries.filter((entry) => entry.status === "AGENDADA").length,
    performed: entries.filter((entry) => entry.status === "REALIZADA").length,
    absent: entries.filter((entry) => entry.status === "AUSENTE").length,
    cancelled: entries.filter((entry) => entry.status === "CANCELADA").length,
    results: entries.reduce((sum, entry) => sum + entry.results.length, 0),
  };
}

// Converte a resposta do backend: visitas do mais antigo para o mais recente e resultados de
// cada visita em ordem cronológica de registro (a API os devolve do mais recente para o mais antigo).
export function historyFromApi(response: ParticipantHistoryResponse): HistoryEntry[] {
  return sortEntries(
    response.visits.map((visit) => ({
      scheduledVisitId: visit.scheduledVisitId,
      plannedVisitId: visit.plannedVisitId,
      visitName: visit.plannedVisitName || "Visita",
      scheduledAt: visit.scheduledAt,
      status: visit.status,
      results: sortResults(visit.results),
    })),
  );
}

type BuildHistoryInput = {
  participantId: string; // id do participante incluído
  scheduledVisits: readonly ScheduledVisit[];
  plannedVisits: readonly Pick<PlannedVisit, "id" | "name">[];
  getResults: (scheduledVisitId: string) => readonly VisitEvaluationResult[];
};

// Sessão demonstrativa: reúne as visitas agendadas do participante a partir dos dados em memória.
export function buildHistory({
  participantId,
  scheduledVisits,
  plannedVisits,
  getResults,
}: BuildHistoryInput): { entries: HistoryEntry[]; summary: HistorySummary } {
  const entries = sortEntries(
    scheduledVisits
      .filter((visit) => visit.includedParticipantId === participantId)
      .map((visit) => ({
        scheduledVisitId: visit.id,
        plannedVisitId: visit.plannedVisitId,
        visitName:
          plannedVisits.find((planned) => planned.id === visit.plannedVisitId)?.name ??
          visit.plannedVisitName ??
          "Visita",
        scheduledAt: visit.scheduledAt,
        status: visit.status,
        results: sortResults(getResults(visit.id)),
      })),
  );
  return { entries, summary: summarizeHistory(entries) };
}