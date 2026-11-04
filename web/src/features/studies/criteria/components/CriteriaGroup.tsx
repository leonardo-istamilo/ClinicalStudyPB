import { Link } from "react-router-dom";
import type { Criterion, CriterionType } from "../types";
import { criterionTypeLabels } from "../types";

type CriteriaGroupProps = {
  studyId: string;
  type: CriterionType;
  criteria: Criterion[];
  canWrite: boolean;
};

const styles: Record<CriterionType, { badge: string; marker: string }> = {
  INCLUSAO: { badge: "bg-teal-50 text-teal-800", marker: "bg-teal-50 text-teal-700" },
  EXCLUSAO: { badge: "bg-rose-50 text-rose-800", marker: "bg-rose-50 text-rose-700" },
};

export function CriteriaGroup({ studyId, type, criteria, canWrite }: CriteriaGroupProps) {
  const label = criterionTypeLabels[type];
  const headingId = `criteria-${type.toLowerCase()}-heading`;
  const sorted = [...criteria].sort((a, b) => a.order - b.order);

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <h2 id={headingId} className="text-lg font-bold text-slate-800">
            Critérios de {label.toLowerCase()}
          </h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[type].badge}`}
          >
            {sorted.length}
          </span>
        </div>
        {canWrite && (
          <Link
            to={`/studies/${studyId}/criteria/new?type=${type}`}
            className="rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
          >
            + Adicionar
          </Link>
        )}
      </div>

      {sorted.length > 0 ? (
        <ol className="divide-y divide-slate-100">
          {sorted.map((criterion) => (
            <li
              key={criterion.id}
              className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6"
            >
              <div className="flex min-w-0 items-start gap-4">
                <span
                  aria-hidden="true"
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${styles[type].marker}`}
                >
                  {criterion.order}
                </span>
                <p className="min-w-0 break-words text-sm leading-relaxed text-slate-700">
                  {criterion.description}
                </p>
              </div>
              {canWrite && (
                <Link
                  to={`/studies/${studyId}/criteria/${criterion.id}/edit`}
                  aria-label={`Editar critério ${criterion.order} de ${label.toLowerCase()}`}
                  className="shrink-0 rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Editar
                </Link>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="px-5 py-8 text-center text-sm text-slate-500 sm:px-6">
          Nenhum critério de {label.toLowerCase()} cadastrado para este estudo.
        </p>
      )}
    </section>
  );
}