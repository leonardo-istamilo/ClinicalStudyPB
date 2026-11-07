import { createContext, useContext } from "react";
import type { Criterion, CriterionInput } from "../types";

export type CriteriaState = { loading: boolean; error: string | null };

export type CriteriaStore = {
  getCriteria: (studyId: string) => Criterion[];
  getState: (studyId: string) => CriteriaState;
  loadCriteria: (studyId: string, signal?: AbortSignal) => Promise<void>;
  createCriterion: (studyId: string, input: CriterionInput) => Promise<void>;
  updateCriterion: (
    studyId: string,
    criterionId: string,
    input: CriterionInput,
  ) => Promise<void>;
};

export const CriteriaContext = createContext<CriteriaStore | null>(null);

export function useCriteria(): CriteriaStore {
  const context = useContext(CriteriaContext);
  if (!context) throw new Error("useCriteria precisa estar dentro de CriteriaProvider.");
  return context;
}