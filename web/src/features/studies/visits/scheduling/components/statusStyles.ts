import type { ScheduledVisitStatus } from "../types";

/** Realce da linha na listagem, por situação (RF13 / #3863). */
export const rowAccent: Record<ScheduledVisitStatus, string> = {
  AGENDADA: "border-l-4 border-l-sky-400",
  REALIZADA: "border-l-4 border-l-emerald-500",
  AUSENTE: "border-l-4 border-l-amber-500",
  CANCELADA: "border-l-4 border-l-slate-300 bg-slate-50 text-slate-500",
};
