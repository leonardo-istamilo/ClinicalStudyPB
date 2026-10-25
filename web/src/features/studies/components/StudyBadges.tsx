import type { StudyStatus } from "../types";

const statusStyles: Record<StudyStatus, { label: string; className: string }> = {
  PLANEJAMENTO: { label: "Planejamento", className: "bg-slate-100 text-slate-700" },
  RECRUTAMENTO: { label: "Recrutamento", className: "bg-teal-50 text-teal-800" },
  EXECUCAO: { label: "Execução", className: "bg-emerald-50 text-emerald-800" },
  ENCERRADO: { label: "Encerrado", className: "bg-amber-50 text-amber-800" },
};

export const studyStatusLabels: Record<StudyStatus, string> = {
  PLANEJAMENTO: statusStyles.PLANEJAMENTO.label,
  RECRUTAMENTO: statusStyles.RECRUTAMENTO.label,
  EXECUCAO: statusStyles.EXECUCAO.label,
  ENCERRADO: statusStyles.ENCERRADO.label,
};

export function StudyStatusBadge({ status }: { status: StudyStatus }) {
  const { label, className } = statusStyles[status];
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}