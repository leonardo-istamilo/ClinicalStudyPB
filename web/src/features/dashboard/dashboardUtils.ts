import type { StudyIndicators } from "./types";

// Percentual vindo do backend (ex.: 83.33) no formato brasileiro, com no máximo uma casa.
export function formatRate(rate: number): string {
  return `${rate.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}

// Largura (0 a 100) da barra de `part` sobre `total`; sem base de cálculo, a barra fica vazia.
export function barWidth(part: number, total: number): number {
  if (total <= 0 || part <= 0) return 0;
  return Math.min(100, (part / total) * 100);
}

// Rótulo legível para uma situação cujo nome vem do backend (ex.: EM_ANALISE -> "Em analise").
export function humanizeStatus(key: string): string {
  const text = key.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Estudo sem nenhum candidato, participante incluído nem visita agendada.
export function isEmptyIndicators(indicators: StudyIndicators): boolean {
  return (
    indicators.candidates.total === 0 &&
    indicators.participants.totalIncluded === 0 &&
    indicators.visits.total === 0
  );
}