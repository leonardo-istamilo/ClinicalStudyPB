import { useCallback, useState, type ReactNode } from "react";
import { seedVisits } from "../data/demoVisits";
import type { ActivityInput, PlannedVisit, VisitActivity, VisitInput } from "../types";
import { VisitsContext } from "./VisitsContext";

// Estado em memória por estudo: nada é salvo no navegador ou enviado a uma API.
// Enquanto não houver backend para o RF06, vale para qualquer sessão (inclusive com login real).
// A integração substituirá este provider por chamadas à API; as funções já são assíncronas.
export function VisitsProvider({ children }: { children: ReactNode }) {
  const [byStudy, setByStudy] = useState<Record<string, PlannedVisit[]>>({});

  const getVisits = useCallback(
    (studyId: string) => byStudy[studyId] ?? seedVisits(studyId),
    [byStudy],
  );

  const change = useCallback(
    (studyId: string, update: (visits: PlannedVisit[]) => PlannedVisit[]) => {
      setByStudy((current) => ({
        ...current,
        [studyId]: update(current[studyId] ?? seedVisits(studyId)),
      }));
    },
    [],
  );

  const createVisit = useCallback(
    async (studyId: string, input: VisitInput) => {
      change(studyId, (visits) => [
        ...visits,
        {
          id: `${studyId}-visit-${crypto.randomUUID()}`,
          studyId,
          name: input.name,
          day: input.day,
          description: input.description,
          activities: [],
        },
      ]);
    },
    [change],
  );

  const updateVisit = useCallback(
    async (studyId: string, visitId: string, input: VisitInput) => {
      change(studyId, (visits) =>
        visits.map((visit) => (visit.id === visitId ? { ...visit, ...input } : visit)),
      );
    },
    [change],
  );

  const createActivity = useCallback(
    async (studyId: string, visitId: string, input: ActivityInput) => {
      change(studyId, (visits) =>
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
    },
    [change],
  );

  const updateActivity = useCallback(
    async (studyId: string, visitId: string, activityId: string, input: ActivityInput) => {
      change(studyId, (visits) =>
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
    },
    [change],
  );

  return (
    <VisitsContext.Provider
      value={{ getVisits, createVisit, updateVisit, createActivity, updateActivity }}
    >
      {children}
    </VisitsContext.Provider>
  );
}