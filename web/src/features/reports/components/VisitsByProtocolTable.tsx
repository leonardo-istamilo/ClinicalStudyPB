import type { VisitSummary } from "../types";

type VisitsByProtocolTableProps = {
  visits: VisitSummary[];
};

const numberCell = "px-3 py-2.5 text-right tabular-nums";

// Visitas por etapa do protocolo, na ordem do protocolo, com linha de total.
export function VisitsByProtocolTable({ visits }: VisitsByProtocolTableProps) {
  if (visits.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Nenhuma visita prevista cadastrada para este estudo.
      </p>
    );
  }

  const ordered = [...visits].sort((a, b) => a.visitOrder - b.visitOrder);
  const total = (pick: (visit: VisitSummary) => number) =>
    ordered.reduce((sum, visit) => sum + pick(visit), 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <tr>
            <th scope="col" className="py-2 pr-3">Ordem</th>
            <th scope="col" className="px-3 py-2">Visita</th>
            <th scope="col" className="px-3 py-2 text-right">Agendadas</th>
            <th scope="col" className="px-3 py-2 text-right">Realizadas</th>
            <th scope="col" className="px-3 py-2 text-right">Ausentes</th>
            <th scope="col" className="px-3 py-2 text-right">Canceladas</th>
            <th scope="col" className="py-2 pl-3 text-right">Pendentes</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {ordered.map((visit) => (
            <tr key={visit.plannedVisitId}>
              <td className="py-2.5 pr-3 text-slate-500">{visit.visitOrder}</td>
              <th scope="row" className="px-3 py-2.5 font-medium text-slate-700">
                {visit.visitName}
              </th>
              <td className={numberCell}>{visit.scheduled}</td>
              <td className={numberCell}>{visit.completed}</td>
              <td className={numberCell}>{visit.absent}</td>
              <td className={numberCell}>{visit.cancelled}</td>
              <td className={`${numberCell} pl-3`}>{visit.pending}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-slate-200 font-semibold text-slate-800">
          <tr>
            <td className="py-2.5 pr-3" />
            <th scope="row" className="px-3 py-2.5">Total</th>
            <td className={numberCell}>{total((v) => v.scheduled)}</td>
            <td className={numberCell}>{total((v) => v.completed)}</td>
            <td className={numberCell}>{total((v) => v.absent)}</td>
            <td className={numberCell}>{total((v) => v.cancelled)}</td>
            <td className={`${numberCell} pl-3`}>{total((v) => v.pending)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}