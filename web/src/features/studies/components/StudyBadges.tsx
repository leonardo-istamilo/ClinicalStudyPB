import { studyStatusLabels } from "../studyStatus";
import type { StudyStatus } from "../types";

const statusClasses: Record<StudyStatus, string> = {
  PLANEJAMENTO: "bg-slate-100 text-slate-700",
  RECRUTAMENTO: "bg-teal-50 text-teal-800",
  EXECUCAO: "bg-emerald-50 text-emerald-800",
  ENCERRADO: "bg-amber-50 text-amber-800",
};

export function StudyStatusBadge({ status }: { status: StudyStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[status]}`}
    >
      {studyStatusLabels[status]}
    </span>
  );
}
