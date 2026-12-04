import { studyStatusLabels } from "../../studies/studyStatus";
import type { Study } from "../../studies/types";
import { formatGeneratedAt } from "../reportUtils";

type ReportHeaderProps = {
  study: Study;
  generatedAt: string;
};

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return year && month && day ? `${day}/${month}/${year}` : "—";
}

// Identificação do estudo e data de geração: é o cabeçalho do relatório na tela e na impressão.
export function ReportHeader({ study, generatedAt }: ReportHeaderProps) {
  return (
    <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:shadow-none">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Relatório de recrutamento e acompanhamento
      </p>
      <h2 className="mt-2 break-words text-2xl font-bold text-slate-900">{study.title}</h2>
      <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-xs font-medium text-slate-400">Estado</dt>
          <dd className="mt-0.5 font-medium text-slate-700">{studyStatusLabels[study.status]}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-400">Responsável</dt>
          <dd className="mt-0.5 break-words font-medium text-slate-700">
            {study.responsible.name}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-400">Período</dt>
          <dd className="mt-0.5 font-medium text-slate-700">
            {formatDate(study.startDate)} a {formatDate(study.endDate)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-400">Limite de participantes</dt>
          <dd className="mt-0.5 font-medium text-slate-700">{study.participantLimit}</dd>
        </div>
      </dl>
      <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
        Gerado em {formatGeneratedAt(generatedAt)}
      </p>
    </header>
  );
}