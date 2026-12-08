import { useMemo, useState } from "react";
import { buildDemoIndicators } from "../data/demoIndicators";
import type { StudyIndicators } from "../types";

type StudyIndicatorsState = {
  indicators: StudyIndicators | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

// Indicadores do estudo escolhido. Nesta etapa (#4192) vêm de dados de demonstração; a task #4193 troca
// só este hook pela consulta ao endpoint, mantendo o mesmo formato de retorno (indicadores, carregando e erro).
export function useStudyIndicators(studyId: string): StudyIndicatorsState {
  const [generatedAt, setGeneratedAt] = useState(() => new Date().toISOString());
  const indicators = useMemo(
    () => (studyId ? buildDemoIndicators(studyId, generatedAt) : null),
    [studyId, generatedAt],
  );
  return {
    indicators,
    loading: false,
    error: null,
    reload: () => setGeneratedAt(new Date().toISOString()),
  };
}