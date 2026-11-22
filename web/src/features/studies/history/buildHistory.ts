import type { PlannedVisit } from "../visits/types";
import type { VisitEvaluationResult } from "../visits/results/types";
import type { ScheduledVisit } from "../visits/scheduling/types";
import type { HistoryEntry, HistorySummary } from "./types";

type BuildHistoryInput = {
  participantId: string; // id do participante incluído
  scheduledVisits: readonly ScheduledVisit[];
  plannedVisits: readonly Pick<PlannedVisit, "id" | "name">[];
  getResults: (scheduledVisitId: string) => readonly VisitEvaluationResult[];
};

function time(iso: string): number {
  const value = new Date(iso).getTime();
  return Number.isNaN(value) ? 0 : value;
}

// Reúne as visitas agendadas do participante, da mais antiga para a mais recente, cada uma
// com a situação de comparecimento e os resultados registrados (também em ordem cronológica).
export function buildHistory({
  participantId,
  scheduledVisits,
  plannedVisits,
  getResults,
}: BuildHistoryInput): { entries: HistoryEntry[]; summary: HistorySummary } {
  const entries: HistoryEntry[] = scheduledVisits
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
      results: [...getResults(visit.id)].sort(
        (a, b) => time(a.recordedAt) - time(b.recordedAt) || a.id.localeCompare(b.id),
      ),
    }))
    .sort(
      (a, b) =>
        time(a.scheduledAt) - time(b.scheduledAt) ||
        a.scheduledVisitId.localeCompare(b.scheduledVisitId),
    );

  const summary: HistorySummary = {
    total: entries.length,
    scheduled: entries.filter((entry) => entry.status === "AGENDADA").length,
    performed: entries.filter((entry) => entry.status === "REALIZADA").length,
    absent: entries.filter((entry) => entry.status === "AUSENTE").length,
    cancelled: entries.filter((entry) => entry.status === "CANCELADA").length,
    results: entries.reduce((sum, entry) => sum + entry.results.length, 0),
  };

  return { entries, summary };
}