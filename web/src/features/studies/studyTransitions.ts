import type { StudyStatus } from "./types";

export const studyStatuses: readonly StudyStatus[] = [
  "PLANEJAMENTO", "RECRUTAMENTO", "EXECUCAO", "ENCERRADO",
];

// Regra de EXEMPLO apenas no modo de demonstracao.
// A matriz oficial da Task #3604 precisa ser confirmada com o backend.
const demoTransitions: Readonly<Record<StudyStatus, readonly StudyStatus[]>> = {
  PLANEJAMENTO: ["RECRUTAMENTO"],
  RECRUTAMENTO: ["EXECUCAO"],
  EXECUCAO: ["ENCERRADO"],
  ENCERRADO: [],
};

export function getDemoNextStatuses(current: StudyStatus): readonly StudyStatus[] {
  return demoTransitions[current];
}

// Em sessao real, a API valida a matriz oficial; nao fingimos conhecer suas regras.
export function getPossibleStatusTargets(current: StudyStatus): StudyStatus[] {
  return studyStatuses.filter((status) => status !== current);
}

// Desabilitado por padrao: o endpoint RF07 nao existe na main examinada.
// Ativar APENAS apos conferir com Alissom metodo, path, payload e resposta.
export const statusApiEnabled = import.meta.env.VITE_RF07_STATUS_API_ENABLED === "true";
