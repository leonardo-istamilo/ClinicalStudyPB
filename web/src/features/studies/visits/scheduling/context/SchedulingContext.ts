import { createContext, useContext } from "react";
import type { ScheduleVisitInput, ScheduledVisit, ScheduledVisitStatus } from "../types";

export type SchedulingStore = {
  getScheduledVisits: (studyId: string) => ScheduledVisit[];
  scheduleVisit: (studyId: string, input: ScheduleVisitInput) => Promise<ScheduledVisit>;
  /** RF13 / #3863: registra realização, ausência ou cancelamento de uma visita agendada. */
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
