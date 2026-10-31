import type { StudyStatus } from "./types";

/** Espelho da matriz RF07 em backend/.../study/StudyStatus.java.
 *  A validacao definitiva ocorre no servidor. */
export const studyStatuses: readonly StudyStatus[] = [
  "PLANEJAMENTO", "RECRUTAMENTO", "EXECUCAO", "ENCERRADO",
];

const allowedTransitions: Readonly<Record<StudyStatus, readonly StudyStatus[]>> = {
  PLANEJAMENTO: ["RECRUTAMENTO"],
  RECRUTAMENTO: ["EXECUCAO"],
  EXECUCAO: ["ENCERRADO"],
  ENCERRADO: [],
};

export function getAllowedNextStatuses(current: StudyStatus): readonly StudyStatus[] {
  return allowedTransitions[current];
}
