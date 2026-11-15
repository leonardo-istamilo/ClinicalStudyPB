import { useCallback, useState, type ReactNode } from "react";
import { useAuth } from "../../../../auth/context/AuthContext";
import {
  getAllowedStatusTargets,
  statusLabels,
  type ScheduleVisitInput,
  type ScheduledVisit,
  type ScheduledVisitStatus,
} from "../types";
import { SchedulingContext } from "./SchedulingContext";

const NO_VISITS: ScheduledVisit[] = [];

// Task #3840: os agendamentos ficam SOMENTE em memória, por estudo.
// A API de agendamento ainda não existe; a task #3841 troca este armazenamento
// por chamadas HTTP, mantendo a interface do contexto (getScheduledVisits/scheduleVisit).
export function SchedulingProvider({ children }: { children: ReactNode }) {
  const { user, isDemo } = useAuth();
  // Troca de usuário/modo descarta os agendamentos locais.
  return (
    <SchedulingStore key={`${user?.id ?? "anonymous"}:${isDemo ? "demo" : "real"}`}>
      {children}
    </SchedulingStore>
  );
}

function SchedulingStore({ children }: { children: ReactNode }) {
  const [byStudy, setByStudy] = useState<Record<string, ScheduledVisit[]>>({});

  const getScheduledVisits = useCallback(
    (studyId: string) => byStudy[studyId] ?? NO_VISITS,
    [byStudy],
  );

  const scheduleVisit = useCallback(
    async (studyId: string, input: ScheduleVisitInput): Promise<ScheduledVisit> => {
      const created: ScheduledVisit = {
        id: `scheduled-${crypto.randomUUID()}`,
        studyId,
        ...input,
        status: "AGENDADA",
        createdAt: new Date().toISOString(),
      };
      setByStudy((current) => ({
        ...current,
        [studyId]: [...(current[studyId] ?? []), created],
      }));
      return created;
    },
    [],
  );

  const updateVisitStatus = useCallback(
    async (
      studyId: string,
      scheduledVisitId: string,
      status: ScheduledVisitStatus,
    ): Promise<ScheduledVisit> => {
      const current = (byStudy[studyId] ?? []).find((item) => item.id === scheduledVisitId);
      if (!current) throw new Error("Agendamento não encontrado.");
      if (!getAllowedStatusTargets(current.status).includes(status)) {
        throw new Error(
          `Uma visita ${statusLabels[current.status].toLowerCase()} não pode passar para ${statusLabels[status].toLowerCase()}.`,
        );
      }
      const updated: ScheduledVisit = { ...current, status };
      setByStudy((all) => ({
        ...all,
        [studyId]: (all[studyId] ?? []).map((item) =>
          item.id === scheduledVisitId ? updated : item,
        ),
      }));
      return updated;
    },
    [byStudy],
  );

  return (
    <SchedulingContext.Provider value={{ getScheduledVisits, scheduleVisit, updateVisitStatus }}>
      {children}
    </SchedulingContext.Provider>
  );
}
