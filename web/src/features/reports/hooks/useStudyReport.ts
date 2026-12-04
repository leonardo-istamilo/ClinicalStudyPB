import { useMemo } from "react";
import { buildDemoReport } from "../data/demoReport";
import type { StudyRecruitmentReport } from "../types";

type StudyReportState = {
  report: StudyRecruitmentReport | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

// Relatório do estudo escolhido. Nesta etapa (#4198) vem de dados de demonstração; a task #4200 troca
// só este hook pela consulta ao endpoint, mantendo o mesmo formato de retorno (relatório, carregando e erro).
export function useStudyReport(studyId: string): StudyReportState {
  const report = useMemo(() => (studyId ? buildDemoReport(studyId) : null), [studyId]);
  return { report, loading: false, error: null, reload: () => {} };
}