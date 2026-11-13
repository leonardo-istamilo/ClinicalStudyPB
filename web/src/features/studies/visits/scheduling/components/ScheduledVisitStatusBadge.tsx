import { statusLabels, type ScheduledVisitStatus } from "../types";

const styles: Record<ScheduledVisitStatus, string> = {
  AGENDADA: "bg-teal-50 text-teal-800",
  REALIZADA: "bg-emerald-50 text-emerald-800",
  AUSENTE: "bg-amber-50 text-amber-800",
  CANCELADA: "bg-slate-100 text-slate-600",
};

export function ScheduledVisitStatusBadge({ status }: { status: ScheduledVisitStatus }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
