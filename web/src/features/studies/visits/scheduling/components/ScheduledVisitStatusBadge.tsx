import { statusLabels, type ScheduledVisitStatus } from "../types";

// Cada situação tem cor E símbolo, para não depender só da cor.
const styles: Record<ScheduledVisitStatus, { box: string; symbol: string }> = {
  AGENDADA: { box: "border-sky-200 bg-sky-50 text-sky-800", symbol: "◷" },
  REALIZADA: { box: "border-emerald-200 bg-emerald-50 text-emerald-800", symbol: "✓" },
  AUSENTE: { box: "border-amber-200 bg-amber-50 text-amber-800", symbol: "!" },
  CANCELADA: { box: "border-slate-300 bg-slate-100 text-slate-600", symbol: "✕" },
};

export function ScheduledVisitStatusBadge({ status }: { status: ScheduledVisitStatus }) {
  const { box, symbol } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${box}`}
    >
      <span aria-hidden="true">{symbol}</span>
      {statusLabels[status]}
    </span>
  );
}
