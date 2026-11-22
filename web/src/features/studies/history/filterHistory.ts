import type { HistoryEntry, HistoryFilters } from "./types";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Data local (AAAA-MM-DD) da visita, para comparar com os campos de data do filtro.
function localDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isPeriodValid(from: string, to: string): boolean {
  return !from || !to || from <= to;
}

export function hasActiveFilters(filters: HistoryFilters): boolean {
  return (
    filters.status !== "TODAS" ||
    Boolean(filters.from) ||
    Boolean(filters.to) ||
    Boolean(filters.search.trim())
  );
}

// Filtra o histórico já carregado. Um período invertido (início depois do fim) é ignorado,
// e a tela avisa o problema em vez de esconder todos os registros.
export function filterHistory(
  entries: readonly HistoryEntry[],
  filters: HistoryFilters,
): HistoryEntry[] {
  const term = normalize(filters.search);
  const usePeriod = isPeriodValid(filters.from, filters.to) && Boolean(filters.from || filters.to);

  return entries.filter((entry) => {
    if (filters.status !== "TODAS" && entry.status !== filters.status) return false;

    if (usePeriod) {
      const date = localDate(entry.scheduledAt);
      if (!date) return false;
      if (filters.from && date < filters.from) return false;
      if (filters.to && date > filters.to) return false;
    }

    if (term) {
      const text = normalize(
        [
          entry.visitName,
          ...entry.results.flatMap((result) => [
            result.activityName,
            result.resultValue,
            result.notes,
          ]),
        ].join(" "),
      );
      if (!text.includes(term)) return false;
    }
    return true;
  });
}