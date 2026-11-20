import { createContext, useContext } from "react";
import type { ResultInput, ScheduledVisitOption, VisitEvaluationResult } from "../types";

export type ResultsState = { loading: boolean; error: string | null };

export type ResultsStore = {
  getResults: (scheduledVisitId: string) => VisitEvaluationResult[];
  getState: (scheduledVisitId: string) => ResultsState;
  // Busca os resultados do agendamento na API (na sessão demonstrativa não faz nada).
  loadResults: (studyId: string, scheduledVisitId: string, signal?: AbortSignal) => Promise<void>;
  createResult: (
    scheduledVisit: ScheduledVisitOption,
    activityName: string,
    input: ResultInput,
  ) => Promise<void>;
};

export const ResultsContext = createContext<ResultsStore | null>(null);

export function useResults(): ResultsStore {
  const context = useContext(ResultsContext);
  if (!context) throw new Error("useResults precisa estar dentro de ResultsProvider.");
  return context;
}