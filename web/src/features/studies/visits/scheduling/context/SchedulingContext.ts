import { createContext, useContext } from "react";
import type { ScheduleVisitInput, ScheduledVisit, ScheduledVisitStatus } from "../types";

export type SchedulingState = { loading: boolean; error: string | null };

export type SchedulingStore = {
  getScheduledVisits: (studyId: string) => ScheduledVisit[];
  getState: (studyId: string) => SchedulingState;
  /** Sessão real: busca os agendamentos do estudo na API. Na demo não faz nada. */
  loadScheduledVisits: (studyId: string, signal?: AbortSignal) => Promise<void>;
  scheduleVisit: (studyId: string, input: ScheduleVisitInput) => Promise<ScheduledVisit>;
  /** RF13: registra realização, ausência ou cancelamento. Sessão real: PATCH na API; demo: memória. */
  updateVisitStatus: (
    studyId: string,
    scheduledVisitId: string,
    status: ScheduledVisitStatus,
  ) => Promise<ScheduledVisit>;
};

export const SchedulingContext = createContext<SchedulingStore | null>(null);

export function useScheduling(): SchedulingStore {
  const context = useContext(SchedulingContext);
  if (!context) throw new Error("useScheduling precisa estar dentro de SchedulingProvider.");
  return context;
}
