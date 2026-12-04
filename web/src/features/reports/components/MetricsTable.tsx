export type MetricRow = {
  label: string;
  value: number;
  percent?: string; // percentual já formatado; omitido quando não se aplica
  note?: string;
};

type MetricsTableProps = {
  rows: MetricRow[];
  percentHeader?: string;
};

// Tabela de indicadores: nome, quantidade e, opcionalmente, o percentual sobre uma base.
export function MetricsTable({ rows, percentHeader }: MetricsTableProps) {
  const showPercent = rows.some((row) => row.percent !== undefined);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[20rem] text-left text-sm">
        <thead className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <tr>
            <th scope="col" className="py-2 pr-4">Indicador</th>
            <th scope="col" className="px-4 py-2 text-right">Quantidade</th>
            {showPercent && (
              <th scope="col" className="py-2 pl-4 text-right">{percentHeader ?? "%"}</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="py-2.5 pr-4 font-medium text-slate-700">
                {row.label}
                {row.note && (
                  <span className="block text-xs font-normal text-slate-400">{row.note}</span>
                )}
              </th>
              <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-800">
                {row.value}
              </td>
              {showPercent && (
                <td className="py-2.5 pl-4 text-right tabular-nums text-slate-500">
                  {row.percent ?? ""}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}