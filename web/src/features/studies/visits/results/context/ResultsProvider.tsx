import { useCallback, useState, type ReactNode } from "react";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import { listResults, postResult } from "../services/resultsApi";
import type { ResultInput, ScheduledVisitOption, VisitEvaluationResult } from "../types";
import { ResultsContext, type ResultsState } from "./ResultsContext";

type Entry = { results: VisitEvaluationResult[]; loaded: boolean; error: string | null };

const NO_RESULTS: VisitEvaluationResult[] = [];

// Sessão autenticada: resultados vêm e vão para a API (PostgreSQL), por agendamento.
// Sessão DEV demonstrativa: ficam somente em memória.
export function ResultsProvider({ children }: { children: ReactNode }) {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const [demoByVisit, setDemoByVisit] = useState<Record<string, VisitEvaluationResult[]>>({});
  const [entries, setEntries] = useState<Record<string, Entry>>({});

  const getResults = useCallback(
    (scheduledVisitId: string) =>
      isDemo
        ? (demoByVisit[scheduledVisitId] ?? NO_RESULTS)
        : (entries[scheduledVisitId]?.results ?? NO_RESULTS),
    [isDemo, demoByVisit, entries],
  );

  const getState = useCallback(
    (scheduledVisitId: string): ResultsState => {
      if (isDemo) return { loading: false, error: null };
      const entry = entries[scheduledVisitId];
      // Sem registro ainda, a primeira busca está para começar.
      if (!entry) return { loading: true, error: null };
      return { loading: !entry.loaded && !entry.error, error: entry.error };
    },
    [isDemo, entries],
  );

  const loadResults = useCallback(
    async (studyId: string, scheduledVisitId: string, signal?: AbortSignal) => {
      if (isDemo || !studyId || !scheduledVisitId) return;
      if (!token) {
        setEntries((current) => ({
          ...current,
          [scheduledVisitId]: {
            results: [],
            loaded: false,
            error: "Sessão ausente. Entre novamente.",
          },
        }));
        return;
      }
      setEntries((current) => ({
        ...current,
        [scheduledVisitId]: {
          results: current[scheduledVisitId]?.results ?? [],
          loaded: current[scheduledVisitId]?.loaded ?? false,
          error: null,
        },
      }));
      try {
        const results = await listResults(token, studyId, scheduledVisitId, signal);
        if (signal?.aborted) return;
        setEntries((current) => ({
          ...current,
          [scheduledVisitId]: { results, loaded: true, error: null },
        }));
      } catch (err) {
        if (signal?.aborted) return;
        const message = handleError(err);
        setEntries((current) => ({
          ...current,
          [scheduledVisitId]: {
            results: current[scheduledVisitId]?.results ?? [],
            loaded: false,
            error: message,
          },
        }));
      }
    },
    [isDemo, token, handleError],
  );

  const createResult = useCallback(
    async (scheduledVisit: ScheduledVisitOption, activityName: string, input: ResultInput) => {
      if (isDemo) {
        const existing = demoByVisit[scheduledVisit.id] ?? NO_RESULTS;
        // O backend recusa (409) um segundo resultado para a mesma atividade no agendamento.
        if (existing.some((result) => result.visitActivityId === input.visitActivityId)) {
          throw new Error("Já existe resultado registrado para esta atividade neste agendamento.");
        }
        const created: VisitEvaluationResult = {
          id: `${scheduledVisit.id}-result-${crypto.randomUUID()}`,
          scheduledVisitId: scheduledVisit.id,
          visitActivityId: input.visitActivityId,
          activityName,
          plannedVisitId: scheduledVisit.plannedVisitId,
          resultValue: input.resultValue,
          notes: input.notes ?? "",
          recordedAt: new Date().toISOString(),
        };
        setDemoByVisit((current) => ({
          ...current,
          [scheduledVisit.id]: [created, ...(current[scheduledVisit.id] ?? [])],
        }));
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const created = await postResult(token, scheduledVisit.studyId, scheduledVisit.id, input);
      // A API lista do mais recente para o mais antigo; o novo registro entra no topo.
      setEntries((current) => ({
        ...current,
        [scheduledVisit.id]: {
          results: [created, ...(current[scheduledVisit.id]?.results ?? [])],
          loaded: current[scheduledVisit.id]?.loaded ?? false,
          error: null,
        },
      }));
    },
    [isDemo, token, demoByVisit],
  );

  return (
    <ResultsContext.Provider value={{ getResults, getState, loadResults, createResult }}>
      {children}
    </ResultsContext.Provider>
  );
}