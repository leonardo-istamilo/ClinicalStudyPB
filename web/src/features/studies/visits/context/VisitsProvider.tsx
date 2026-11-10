import { useCallback, useState, type ReactNode } from "react";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { seedVisits } from "../data/demoVisits";
import {
  listVisits,
  postActivity,
  postVisit,
  putActivity,
  putVisit,
} from "../services/visitsApi";
import type { ActivityInput, PlannedVisit, VisitActivity, VisitInput } from "../types";
import { VisitsContext, type VisitsState } from "./VisitsContext";

type Entry = { visits: PlannedVisit[]; loaded: boolean; error: string | null };
 
const NO_VISITS: PlannedVisit[] = [];
 
// Sessão autenticada: visitas e atividades vêm e vão para a API (PostgreSQL).
// Sessão DEV demonstrativa: ficam somente em memória, por estudo.
export function VisitsProvider({ children }: { children: ReactNode }) {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const [demoByStudy, setDemoByStudy] = useState<Record<string, PlannedVisit[]>>({});
  const [entries, setEntries] = useState<Record<string, Entry>>({});

  const getVisits = useCallback(
    (studyId: string) =>
      isDemo
        ? (demoByStudy[studyId] ?? seedVisits(studyId))
        : (entries[studyId]?.visits ?? NO_VISITS),
    [isDemo, demoByStudy, entries],
  );

  const getState = useCallback(
    (studyId: string): VisitsState => {
      if (isDemo) return { loading: false, error: null };
      const entry = entries[studyId];
      // Sem registro ainda, a primeira busca está para começar.
      if (!entry) return { loading: true, error: null };
      return { loading: !entry.loaded && !entry.error, error: entry.error };
    },
    [isDemo, entries],
  );

  const changeEntry = useCallback(
    (studyId: string, update: (visits: PlannedVisit[]) => PlannedVisit[]) => {
      setEntries((current) => ({
        ...current,
        [studyId]: {
          visits: update(current[studyId]?.visits ?? []),
          loaded: current[studyId]?.loaded ?? false,
          error: null,
        },
      }));
    },
    [],
  );
 
  // Atualiza a lista em memória de um estudo (sessão demonstrativa).
  const changeDemo = useCallback(
    (studyId: string, update: (visits: PlannedVisit[]) => PlannedVisit[]) => {
      setDemoByStudy((current) => ({
        ...current,
        [studyId]: update(current[studyId] ?? seedVisits(studyId)),
      }));
    },
    [],
  );

  const loadVisits = useCallback(
    async (studyId: string, signal?: AbortSignal) => {
      if (isDemo || !studyId) return;
      if (!token) {
        setEntries((current) => ({
          ...current,
          [studyId]: { visits: [], loaded: false, error: "Sessão ausente. Entre novamente." },
        }));
        return;
      }
      setEntries((current) => ({
        ...current,
        [studyId]: {
          visits: current[studyId]?.visits ?? [],
          loaded: current[studyId]?.loaded ?? false,
          error: null,
        },
      }));
      try {
        const visits = await listVisits(token, studyId, signal);
        if (signal?.aborted) return;
        setEntries((current) => ({
          ...current,
          [studyId]: { visits, loaded: true, error: null },
        }));
      } catch (err) {
        if (signal?.aborted) return;
        const message = handleError(err);
        setEntries((current) => ({
          ...current,
          [studyId]: {
            visits: current[studyId]?.visits ?? [],
            loaded: false,
            error: message,
          },
        }));
      }
    },
    [isDemo, token, handleError],
  );

  const createVisit = useCallback(
    async (studyId: string, input: VisitInput) => {
      if (isDemo) {
        changeDemo(studyId, (visits) => [
          ...visits,
          {
            id: `${studyId}-visit-${crypto.randomUUID()}`,
            studyId,
            name: input.name,
            order: input.order ?? visits.reduce((max, v) => Math.max(max, v.order), 0) + 1,
            day: input.day,
            description: input.description,
            windowBeforeDays: input.windowBeforeDays,
            windowAfterDays: input.windowAfterDays,
            activities: [],
          },
        ]);
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const created = await postVisit(token, studyId, input);
      changeEntry(studyId, (visits) => [...visits, created]);
    },
    [isDemo, token, changeDemo, changeEntry],
  );

  const updateVisit = useCallback(
    async (studyId: string, visitId: string, input: VisitInput) => {
      if (isDemo) {
        changeDemo(studyId, (visits) =>
          visits.map((visit) =>
            visit.id === visitId
              ? { ...visit, ...input, order: input.order ?? visit.order }
              : visit,
          ),
        );
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const updated = await putVisit(token, studyId, visitId, input);
      changeEntry(studyId, (visits) =>
        visits.map((visit) => (visit.id === visitId ? updated : visit)),
      );
    },
    [isDemo, token, changeDemo, changeEntry],
  );

  const createActivity = useCallback(
    async (studyId: string, visitId: string, input: ActivityInput) => {
      if (isDemo) {
        changeDemo(studyId, (visits) =>
          visits.map((visit) => {
            if (visit.id !== visitId) return visit;
            const nextOrder = visit.activities.reduce((max, a) => Math.max(max, a.order), 0) + 1;
            const created: VisitActivity = {
              id: `${visitId}-activity-${crypto.randomUUID()}`,
              visitId,
              name: input.name,
              description: input.description,
              order: input.order ?? nextOrder,
            };
            return { ...visit, activities: [...visit.activities, created] };
          }),
        );
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const created = await postActivity(token, studyId, visitId, input);
      changeEntry(studyId, (visits) =>
        visits.map((visit) =>
          visit.id === visitId ? { ...visit, activities: [...visit.activities, created] } : visit,
        ),
      );
    },
    [isDemo, token, changeDemo, changeEntry],
  );

  const updateActivity = useCallback(
    async (studyId: string, visitId: string, activityId: string, input: ActivityInput) => {
      if (isDemo) {
        changeDemo(studyId, (visits) =>
          visits.map((visit) =>
            visit.id !== visitId
              ? visit
              : {
                  ...visit,
                  activities: visit.activities.map((activity) =>
                    activity.id === activityId
                      ? {
                          ...activity,
                          name: input.name,
                          description: input.description,
                          order: input.order ?? activity.order,
                        }
                      : activity,
                  ),
                },
          ),
        );
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const updated = await putActivity(token, studyId, visitId, activityId, input);
      changeEntry(studyId, (visits) =>
        visits.map((visit) =>
          visit.id !== visitId
            ? visit
            : {
                ...visit,
                activities: visit.activities.map((activity) =>
                  activity.id === activityId ? updated : activity,
                ),
              },
        ),
      );
    },
    [isDemo, token, changeDemo, changeEntry],
  );

  return (
    <VisitsContext.Provider
      value={{
        getVisits,
        getState,
        loadVisits,
        createVisit,
        updateVisit,
        createActivity,
        updateActivity,
      }}
    >
      {children}
    </VisitsContext.Provider>
  );
}