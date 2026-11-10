import { createContext, useContext } from "react";
import type { ActivityInput, PlannedVisit, VisitInput } from "../types";

export type VisitsState = { loading: boolean; error: string | null };

export type VisitsStore = {
  getVisits: (studyId: string) => PlannedVisit[];
  getState: (studyId: string) => VisitsState;
  loadVisits: (studyId: string, signal?: AbortSignal) => Promise<void>;
  createVisit: (studyId: string, input: VisitInput) => Promise<void>;
  updateVisit: (studyId: string, visitId: string, input: VisitInput) => Promise<void>;
  createActivity: (studyId: string, visitId: string, input: ActivityInput) => Promise<void>;
  updateActivity: (
    studyId: string,
    visitId: string,
    activityId: string,
    input: ActivityInput,
  ) => Promise<void>;
};

export const VisitsContext = createContext<VisitsStore | null>(null);

export function useVisits(): VisitsStore {
  const context = useContext(VisitsContext);
  if (!context) throw new Error("useVisits precisa estar dentro de VisitsProvider.");
  return context;
}