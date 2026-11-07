import { useCallback, useState, type ReactNode } from "react";
import { seedCriteria } from "../data/DemoCriteria";
import type { Criterion, CriterionInput, CriterionType } from "../types";
import { CriteriaContext, type CriteriaState } from "./CriteriaContext";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { listCriteria, postCriterion, putCriterion } from "../services/criteriaApi";

type Entry = { criteria: Criterion[]; loaded: boolean; error: string | null };
 
const NO_CRITERIA: Criterion[] = [];
 
function nextDemoOrder(list: readonly Criterion[], type: CriterionType): number {
  return (
    list.filter((c) => c.type === type).reduce((max, c) => Math.max(max, c.order), 0) + 1
  );
}

// Sessão autenticada: os critérios vêm e vão para a API (PostgreSQL).
// Sessão DEV demonstrativa: ficam somente em memória, por estudo.

export function CriteriaProvider({ children }: { children: ReactNode }) {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const [demoByStudy, setDemoByStudy] = useState<Record<string, Criterion[]>>({});
  const [entries, setEntries] = useState<Record<string, Entry>>({});

  const getCriteria = useCallback(
    (studyId: string) =>
      isDemo
        ? (demoByStudy[studyId] ?? seedCriteria(studyId))
        : (entries[studyId]?.criteria ?? NO_CRITERIA),
    [isDemo, demoByStudy, entries],
  );

  const getState = useCallback(
    (studyId: string): CriteriaState => {
      if (isDemo) return { loading: false, error: null };
      const entry = entries[studyId];
      // Sem registro ainda, a primeira busca está para começar.
      if (!entry) return { loading: true, error: null };
      return { loading: !entry.loaded && !entry.error, error: entry.error };
    },
    [isDemo, entries],
  );

  const loadCriteria = useCallback(
    async (studyId: string, signal?: AbortSignal) => {
      if (isDemo || !studyId) return;
      if (!token) {
        setEntries((current) => ({
          ...current,
          [studyId]: { criteria: [], loaded: false, error: "Sessão ausente. Entre novamente." },
        }));
        return;
      }
      setEntries((current) => ({
        ...current,
        [studyId]: {
          criteria: current[studyId]?.criteria ?? [],
          loaded: current[studyId]?.loaded ?? false,
          error: null,
        },
      }));
      try {
        const criteria = await listCriteria(token, studyId, signal);
        if (signal?.aborted) return;
        setEntries((current) => ({
          ...current,
          [studyId]: { criteria, loaded: true, error: null },
        }));
      } catch (err) {
        if (signal?.aborted) return;
        const message = handleError(err);
        setEntries((current) => ({
          ...current,
          [studyId]: {
            criteria: current[studyId]?.criteria ?? [],
            loaded: false,
            error: message,
          },
        }));
      }
    },
    [isDemo, token, handleError],
  );

  const createCriterion = useCallback(async (studyId: string, input: CriterionInput) => {
    if (isDemo) {
        setDemoByStudy((current) => {
          const base = current[studyId] ?? seedCriteria(studyId);
          const created: Criterion = {
            id: `${studyId}-crit-${crypto.randomUUID()}`,
            studyId,
            type: input.type,
            description: input.description,
            order: input.order ?? nextDemoOrder(base, input.type),
          };
          return { ...current, [studyId]: [...base, created] };
        });
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const created = await postCriterion(token, studyId, input);
      setEntries((current) => ({
        ...current,
        [studyId]: {
          criteria: [...(current[studyId]?.criteria ?? []), created],
          loaded: current[studyId]?.loaded ?? false,
          error: null,
        },
      }));
    },
    [isDemo, token],
  );

  const updateCriterion = useCallback(
    async (studyId: string, criterionId: string, input: CriterionInput) => {
      if (isDemo) {
        setDemoByStudy((current) => {
          const base = current[studyId] ?? seedCriteria(studyId);
          return {
            ...current,
            [studyId]: base.map((criterion) =>
              criterion.id === criterionId
                ? {
                    ...criterion,
                    type: input.type,
                    description: input.description,
                    order: input.order ?? criterion.order,
                  }
                : criterion,
            ),
          };
        });
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const updated = await putCriterion(token, studyId, criterionId, input);
      setEntries((current) => ({
        ...current,
        [studyId]: {
          criteria: (current[studyId]?.criteria ?? []).map((criterion) =>
            criterion.id === criterionId ? updated : criterion,
          ),
          loaded: current[studyId]?.loaded ?? false,
          error: null,
        },
      }));
    },
    [isDemo, token],
  );

  return (
    <CriteriaContext.Provider value={{ getCriteria, getState, loadCriteria, createCriterion, updateCriterion }}>
      {children}
    </CriteriaContext.Provider>
  );
}