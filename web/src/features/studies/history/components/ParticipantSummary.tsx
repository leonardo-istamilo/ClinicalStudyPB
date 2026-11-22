import { statusLabels } from "../../visits/scheduling/types";
import type { SchedulableParticipant } from "../../visits/scheduling/types";
import type { HistorySummary } from "../types";

type ParticipantSummaryProps = {
  participant: SchedulableParticipant;
  studyTitle: string;
  summary: HistorySummary;
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR");
}

function Counter({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-slate-800">{value}</dd>
    </div>
  );
}

// Identificação do participante e resumo do acompanhamento.
export function ParticipantSummary({ participant, studyTitle, summary }: ParticipantSummaryProps) {
  return (
    <section
      aria-labelledby="participant-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Participante
          </p>
          <h2
            id="participant-heading"
            className="mt-1 break-words text-2xl font-bold text-slate-900"
          >
            {participant.name}
          </h2>
          <p className="mt-1 break-words text-sm text-slate-500">
            {participant.code && <span className="font-medium">{participant.code} · </span>}
            Incluído em {formatDate(participant.includedAt)} · {studyTitle}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Counter label="Visitas agendadas" value={summary.total} />
        <Counter label={statusLabels.AGENDADA} value={summary.scheduled} />
        <Counter label={statusLabels.REALIZADA} value={summary.performed} />
        <Counter label={statusLabels.AUSENTE} value={summary.absent} />
        <Counter label={statusLabels.CANCELADA} value={summary.cancelled} />
        <Counter label="Resultados" value={summary.results} />
      </dl>
    </section>
  );
}