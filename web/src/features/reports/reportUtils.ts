import type { StudyRecruitmentReport } from "./types";

// Percentual de `part` sobre `total`, no formato brasileiro. Sem base de cálculo, devolve "—".
export function formatPercent(part: number, total: number): string {
  if (total <= 0) return "—";
  const value = (part / total) * 100;
  return `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}

export function formatGeneratedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" });
}

// Estudo sem nenhum registro de recrutamento nem de acompanhamento.
export function isEmptyReport(report: StudyRecruitmentReport): boolean {
  return (
    report.recruitment.candidates === 0 &&
    report.recruitment.included === 0 &&
    report.followUp.plannedVisits === 0 &&
    report.followUp.scheduledVisits === 0
  );
}