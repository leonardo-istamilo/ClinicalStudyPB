import { useCallback, useRef, useState, type ReactNode } from "react";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import {
  listScheduledVisits,
  patchScheduledVisitStatus,
  postScheduledVisit,
} from "../services/scheduledVisitsApi";
import {
  getAllowedStatusTargets,
  statusLabels,
  type ScheduleVisitInput,
  type ScheduledVisit,
  type ScheduledVisitStatus,
} from "../types";
import { SchedulingContext, type SchedulingState } from "./SchedulingContext";

type Entry = { visits: ScheduledVisit[]; loaded: boolean; error: string | null };

const NO_VISITS: ScheduledVisit[] = [];

// Sessão autenticada: os agendamentos vêm e vão para a API (RF12 / #3841).
// Sessão DEV demonstrativa: ficam somente em memória, por estudo.
// A situação da visita (RF13 / #3867) também é gravada na API (PATCH .../status).
export function SchedulingProvider({ children }: { children: ReactNode }) {
  const { user, isDemo } = useAuth();
  // Troca de usuário/modo descarta os agendamentos locais e os carregados.
  return (
    <SchedulingStore key={`${user?.id ?? "anonymous"}:${isDemo ? "demo" : "real"}`}>
      {children}
    </SchedulingStore>
  );
}

function SchedulingStore({ children }: { children: ReactNode }) {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const [demoByStudy, setDemoByStudy] = useState<Record<string, ScheduledVisit[]>>({});
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const latestLoads = useRef(new Map<string, symbol>());

  const getScheduledVisits = useCallback(
    (studyId: string) =>
      isDemo ? (demoByStudy[studyId] ?? NO_VISITS) : (entries[studyId]?.visits ?? NO_VISITS),
    [isDemo, demoByStudy, entries],
  );

  const getState = useCallback(
    (studyId: string): SchedulingState => {
      if (isDemo) return { loading: false, error: null };
      const entry = entries[studyId];
      // Sem registro ainda, a primeira busca está para começar.
      if (!entry) return { loading: true, error: null };
      return { loading: !entry.loaded && !entry.error, error: entry.error };
    },
    [isDemo, entries],
  );

  const loadScheduledVisits = useCallback(
    async (studyId: string, signal?: AbortSignal) => {
      if (isDemo || !studyId || signal?.aborted) return;
      // A consulta mais recente de cada estudo prevalece, mesmo com controllers distintos.
      const request = Symbol();
      latestLoads.current.set(studyId, request);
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
        const visits = await listScheduledVisits(token, studyId, signal);
        if (signal?.aborted || latestLoads.current.get(studyId) !== request) return;
        setEntries((current) => ({
          ...current,
          [studyId]: { visits, loaded: true, error: null },
        }));
      } catch (err) {
        if (signal?.aborted || latestLoads.current.get(studyId) !== request) return;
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

  const scheduleVisit = useCallback(
    async (studyId: string, input: ScheduleVisitInput): Promise<ScheduledVisit> => {
      if (isDemo) {
        const created: ScheduledVisit = {
          id: `scheduled-${crypto.randomUUID()}`,
          studyId,
          ...input,
          status: "AGENDADA",
          createdAt: new Date().toISOString(),
        };
        setDemoByStudy((current) => ({
          ...current,
          [studyId]: [...(current[studyId] ?? []), created],
        }));
        return created;
      }
      if (!token) throw new Error("Sessão ausente.");
      // Erros HTTP (400, 403, 404, 409...) sobem para a tela tratar.
      const created = await postScheduledVisit(token, studyId, input);
      setEntries((current) => ({
        ...current,
        [studyId]: {
          visits: [...(current[studyId]?.visits ?? []), created],
          loaded: current[studyId]?.loaded ?? false,
          error: null,
        },
      }));
      return created;
    },
    [isDemo, token],
  );

  const updateVisitStatus = useCallback(
    async (
      studyId: string,
      scheduledVisitId: string,
      status: ScheduledVisitStatus,
    ): Promise<ScheduledVisit> => {
      if (!isDemo) {
        if (!token) throw new Error("Sessão ausente.");
        // O backend valida a transição (409 se já houver situação final) e registra o histórico.
        // Só atualiza a tela depois da resposta 200; erros HTTP sobem para o diálogo.
        const updated = await patchScheduledVisitStatus(token, studyId, scheduledVisitId, status);
        setEntries((all) => {
          const entry = all[studyId];
          if (!entry) return all;
          return {
            ...all,
            [studyId]: {
              ...entry,
              visits: entry.visits.map((item) => (item.id === scheduledVisitId ? updated : item)),
            },
          };
        });
        return updated;
      }
      const current = (demoByStudy[studyId] ?? []).find((item) => item.id === scheduledVisitId);
      if (!current) throw new Error("Agendamento não encontrado.");
      if (!getAllowedStatusTargets(current.status).includes(status)) {
        throw new Error(
          `Uma visita ${statusLabels[current.status].toLowerCase()} não pode passar para ${statusLabels[status].toLowerCase()}.`,
        );
      }
      const updated: ScheduledVisit = { ...current, status };
      setDemoByStudy((all) => ({
        ...all,
        [studyId]: (all[studyId] ?? []).map((item) =>
          item.id === scheduledVisitId ? updated : item,
        ),
      }));
      return updated;
    },
    [isDemo, token, demoByStudy],
  );

  return (
    <SchedulingContext.Provider
      value={{ getScheduledVisits, getState, loadScheduledVisits, scheduleVisit, updateVisitStatus }}
    >
      {children}
    </SchedulingContext.Provider>
  );
}
