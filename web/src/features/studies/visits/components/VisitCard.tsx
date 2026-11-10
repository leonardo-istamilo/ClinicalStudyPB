import { Link } from "react-router-dom";
import { formatVisitDay, formatVisitWindow } from "../types";
import type { PlannedVisit } from "../types";

type VisitCardProps = {
  visit: PlannedVisit;
  canWrite: boolean;
};

export function VisitCard({ visit, canWrite }: VisitCardProps) {
  const base = `/studies/${visit.studyId}/visits/${visit.id}`;
  const headingId = `visit-${visit.id}-heading`;
  const activities = [...visit.activities].sort((a, b) => a.order - b.order);
  const windowLabel = formatVisitWindow(visit.windowBeforeDays, visit.windowAfterDays);

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Visita {visit.order}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 id={headingId} className="text-lg font-bold text-slate-800">
              {visit.name}
            </h2>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              {formatVisitDay(visit.day)}
            </span>
          </div>
          {windowLabel && <p className="mt-1 text-xs text-slate-500">{windowLabel}</p>}
          {visit.description && (
            <p className="mt-1 break-words text-sm text-slate-500">{visit.description}</p>
          )}
        </div>
        {canWrite && (
          <div className="flex flex-wrap gap-2">
            <Link
              to={`${base}/activities/new`}
              className="rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
            >
              + Atividade
            </Link>
            <Link
              to={`${base}/edit`}
              aria-label={`Editar visita ${visit.name}`}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Editar visita
            </Link>
          </div>
        )}
      </div>
 
      {activities.length > 0 ? (
        <ol className="divide-y divide-slate-100">
          {activities.map((activity) => (
            <li
              key={activity.id}
              className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6"
            >
              <div className="flex min-w-0 items-start gap-4">
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-sm font-bold text-teal-700"
                >
                  {activity.order}
                </span>
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-slate-700">
                    {activity.name}
                  </p>
                  {activity.description && (
                    <p className="mt-0.5 break-words text-sm text-slate-500">
                      {activity.description}
                    </p>
                  )}
                </div>
              </div>
              {canWrite && (
                <Link
                  to={`${base}/activities/${activity.id}/edit`}
                  aria-label={`Editar atividade ${activity.name}`}
                  className="shrink-0 rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Editar
                </Link>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="px-5 py-6 text-center text-sm text-slate-500 sm:px-6">
          Nenhuma atividade cadastrada para esta visita.
        </p>
      )}
    </section>
  );
}