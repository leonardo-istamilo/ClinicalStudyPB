import type { StudyStatus } from "./types";

export const studyStatusLabels: Record<StudyStatus, string> = {
  PLANEJAMENTO: "Planejamento",
  RECRUTAMENTO: "Recrutamento",
  EXECUCAO: "Execução",
  ENCERRADO: "Encerrado",
};