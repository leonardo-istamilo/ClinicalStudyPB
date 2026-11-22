import { useEffect, useState } from "react";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { useVisits } from "../../visits/context/VisitsContext";
import { useResults } from "../../visits/results/context/ResultsContext";
import { useScheduling } from "../../visits/scheduling/context/SchedulingContext";
import { useSchedulableParticipants } from "../../visits/scheduling/hooks/useSchedulableParticipants";
import { buildHistory, historyFromApi, summarizeHistory } from "../buildHistory";
import { getParticipantHistory } from "../services/historyApi";
import type { HistoryEntry } from "../types";

type Load = { key: string; entries: HistoryEntry[]; error: string | null };

// Histórico de um participante incluído.
// Sessão real: GET /included-participants/{id}/history (só depois de confirmar o participante).
// Sessão demo: montado a partir dos agendamentos e resultados em memória (a página carrega
// visitas e agendamentos, como as demais telas).
// Erro de consulta fica separado de "sem registros": `error` só vem preenchido quando a chamada falha.
export function useParticipantHistory(studyId: string, participantId: string) {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const { getVisits } = useVisits();
  const { getScheduledVisits } = useScheduling();
  const { getResults } = useResults();
  const {
    participants,
    loading: loadingParticipants,
    error: participantsError,
    reload: reloadParticipants,
  } = useSchedulableParticipants(studyId);
  const [reloadCounter, setReloadCounter] = useState(0);
  const [load, setLoad] = useState<Load | null>(null);

  const participant = participants.find((item) => item.id === participantId);
  const real = Boolean(token) && !isDemo && Boolean(studyId) && Boolean(participantId);
  // Evita um 404 inútil: o histórico só é pedido para um participante que existe no estudo.
  const fetchEnabled = real && Boolean(participant);
  const key = `${token ?? ""}|${studyId}|${participantId}|${reloadCounter}`;

  useEffect(() => {
    if (!fetchEnabled || !token) return;
    const controller = new AbortController();
    getParticipantHistory(token, studyId, participantId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setLoad({ key, entries: historyFromApi(data), error: null });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setLoad({ key, entries: [], error: handleError(err) });
      });
    return () => controller.abort();
  }, [fetchEnabled, token, studyId, participantId, key, handleError]);

  const demo = real
    ? null
    : buildHistory({
        participantId,
        scheduledVisits: getScheduledVisits(studyId),
        plannedVisits: getVisits(studyId),
        getResults,
      });
  const loaded = load?.key === key;
  const entries = demo ? demo.entries : loaded ? load.entries : [];
  const historyLoading = fetchEnabled && !loaded;
  const historyError = fetchEnabled && loaded ? load.error : null;

  return {
    participant,
    entries,
    summary: demo ? demo.summary : summarizeHistory(entries),
    loading: loadingParticipants || historyLoading,
    error: participantsError ?? historyError,
    reload: () => {
      reloadParticipants();
      setReloadCounter((value) => value + 1);
    },
  };
}