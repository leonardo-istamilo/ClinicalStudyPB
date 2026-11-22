import { inputClass } from "../../visits/components/FormStyles";
import { statusLabels } from "../../visits/scheduling/types";
import type { ScheduledVisitStatus } from "../../visits/scheduling/types";
import type { HistoryFilters as Filters } from "../types";

type HistoryFiltersProps = {
  filters: Filters;
  onChange: (next: Filters) => void;
  onClear: () => void;
  periodInvalid: boolean;
  shown: number;
  total: number;
  hasActive: boolean;
};

const statusOptions = Object.keys(statusLabels) as ScheduledVisitStatus[];

// Filtros de consulta do histórico: situação, período da visita e busca por texto.
export function HistoryFilters({
  filters,
  onChange,
  onClear,
  periodInvalid,
  shown,
  total,
  hasActive,
}: HistoryFiltersProps) {
  return (
    <section
      aria-label="Filtros do histórico"
      className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="history-status" className="mb-1 block text-xs font-semibold text-slate-600">
            Situação
          </label>
          <select
            id="history-status"
            value={filters.status}
            onChange={(event) =>
              onChange({ ...filters, status: event.target.value as Filters["status"] })
            }
            className={inputClass(false)}
          >
            <option value="TODAS">Todas as situações</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="history-from" className="mb-1 block text-xs font-semibold text-slate-600">
            Visitas de
          </label>
          <input
            id="history-from"
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(event) => onChange({ ...filters, from: event.target.value })}
            aria-invalid={periodInvalid}
            className={inputClass(periodInvalid)}
          />
        </div>

        <div>
          <label htmlFor="history-to" className="mb-1 block text-xs font-semibold text-slate-600">
            até
          </label>
          <input
            id="history-to"
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(event) => onChange({ ...filters, to: event.target.value })}
            aria-invalid={periodInvalid}
            className={inputClass(periodInvalid)}
          />
        </div>

        <div>
          <label htmlFor="history-search" className="mb-1 block text-xs font-semibold text-slate-600">
            Buscar
          </label>
          <input
            id="history-search"
            type="search"
            placeholder="Visita, atividade ou resultado"
            value={filters.search}
            onChange={(event) => onChange({ ...filters, search: event.target.value })}
            className={inputClass(false)}
          />
        </div>
      </div>

      {periodInvalid && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600">
          A data inicial é posterior à data final. O período foi ignorado até ser corrigido.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <p aria-live="polite">
          Exibindo <strong className="text-slate-700">{shown}</strong> de{" "}
          <strong className="text-slate-700">{total}</strong> visitas
        </p>
        {hasActive && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg border border-teal-700 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
          >
            Limpar filtros
          </button>
        )}
      </div>
    </section>
  );
}