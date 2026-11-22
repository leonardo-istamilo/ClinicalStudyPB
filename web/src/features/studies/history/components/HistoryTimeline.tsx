import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import { ScheduledVisitStatusBadge } from "../../visits/scheduling/components/ScheduledVisitStatusBadge";
import { formatDateTime } from "../../visits/scheduling/types";
import type { ScheduledVisitStatus } from "../../visits/scheduling/types";
import type { HistoryEntry } from "../types";

type HistoryTimelineProps = {
  entries: HistoryEntry[];
  getResultsState: (scheduledVisitId: string) => { loading: boolean; error: string | null };
  onRetryResults: (scheduledVisitId: string) => void;
};

const dotClass: Record<ScheduledVisitStatus, string> = {
  AGENDADA: "bg-sky-500",
  REALIZADA: "bg-emerald-500",
  AUSENTE: "bg-amber-500",
  CANCELADA: "bg-slate-400",
};

const statusNote: Partial<Record<ScheduledVisitStatus, string>> = {
  AGENDADA: "Visita ainda não realizada.",
  AUSENTE: "O participante não compareceu a esta visita.",
  CANCELADA: "Visita cancelada.",
};

// Linha do tempo: da visita mais antiga para a mais recente.
export function HistoryTimeline({ entries, getResultsState, onRetryResults }: HistoryTimelineProps) {
  return (
    <ol className="relative mt-8 space-y-6 border-l-2 border-slate-200 pl-6 sm:pl-8">
      {entries.map((entry) => {
        const state = getResultsState(entry.scheduledVisitId);
        const performed = entry.status === "REALIZADA";
        return (
          <li key={entry.scheduledVisitId} className="relative">
            <span
              aria-hidden="true"
              className={`absolute -left-[33px] top-6 h-3.5 w-3.5 rounded-full ring-4 ring-slate-50 sm:-left-[41px] ${dotClass[entry.status]}`}
            />
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="break-words text-lg font-bold text-slate-800">
                    {entry.visitName}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {formatDateTime(entry.scheduledAt)}
                  </p>
                </div>
                <ScheduledVisitStatusBadge status={entry.status} />
              </header>

              {!performed && (
                <p className="mt-4 text-sm text-slate-500">{statusNote[entry.status]}</p>
              )}

              {performed && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Avaliações registradas
                  </h4>

                  {state.error && (
                    <div className="mt-3">
                      <FeedbackMessage tone="error">
                        <span>{state.error}</span>{" "}
                        <button
                          type="button"
                          onClick={() => onRetryResults(entry.scheduledVisitId)}
                          className="ml-2 font-semibold underline"
                        >
                          Tentar novamente
                        </button>
                      </FeedbackMessage>
                    </div>
                  )}
                  {state.loading && (
                    <p role="status" className="mt-3 text-sm text-teal-700">
                      Carregando avaliações...
                    </p>
                  )}
                  {!state.loading && !state.error && entry.results.length === 0 && (
                    <p className="mt-3 text-sm text-slate-500">
                      Nenhum resultado registrado nesta visita.
                    </p>
                  )}
                  {!state.loading && !state.error && entry.results.length > 0 && (
                    <ul className="mt-3 space-y-3">
                      {entry.results.map((result) => (
                        <li
                          key={result.id}
                          className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="break-words text-sm font-semibold text-slate-700">
                              {result.activityName}
                            </p>
                            <span className="text-xs text-slate-500">
                              Registrado em {formatDateTime(result.recordedAt)}
                            </span>
                          </div>
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">
                            {result.resultValue}
                          </p>
                          {result.notes && (
                            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-500">
                              <span className="font-semibold text-slate-600">Observações: </span>
                              {result.notes}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </article>
          </li>
        );
      })}
    </ol>
  );
}