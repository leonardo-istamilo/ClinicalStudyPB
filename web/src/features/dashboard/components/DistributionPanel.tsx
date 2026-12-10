import { barWidth } from "../dashboardUtils";
import { formatRate } from "../dashboardUtils";
import { ProgressBar } from "./ProgressBar";

export type DistributionRow = {
  key: string;
  label: string;
  value: number;
  colorClass: string;
};

type DistributionPanelProps = {
  id: string;
  title: string;
  description: string;
  rows: DistributionRow[];
  total: number;
  emptyText: string;
};

// Distribuição de um total por situação, com uma barra proporcional para cada linha.
export function DistributionPanel({
  id,
  title,
  description,
  rows,
  total,
  emptyText,
}: DistributionPanelProps) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h3 id={id} className="text-lg font-bold text-slate-800">
        {title}
      </h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>

      {total === 0 ? (
        <p className="mt-4 text-sm text-slate-500">{emptyText}</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {rows.map((row) => {
            const width = barWidth(row.value, total);
            return (
              <li key={row.key}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="tabular-nums text-slate-500">
                    <strong className="text-slate-800">{row.value}</strong> ·{" "}
                    {formatRate(width)}
                  </span>
                </div>
                <div className="mt-1.5">
                  <ProgressBar label={row.label} percent={width} colorClass={row.colorClass} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}