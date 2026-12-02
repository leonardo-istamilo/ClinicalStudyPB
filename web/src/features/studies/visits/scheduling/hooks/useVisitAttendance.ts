import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../../auth/hooks/useApiErrorHandler";
import { listRescheduleRequests, listVisitConfirmations, type RescheduleRequestResponse, type VisitConfirmationResponse } from "../services/visitAttendanceApi";

type Load = {
  key: string;
  confirmations: VisitConfirmationResponse[];
  requests: RescheduleRequestResponse[];
  error: string | null;
};

/** RF19: dados reais por estudo/sessão; uma busca cancelada nunca substitui outra. */
export function useVisitAttendance(studyId: string) {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const [revision, setRevision] = useState(0);
  const [load, setLoad] = useState<Load | null>(null);
  const enabled = Boolean(token && studyId && !isDemo);
  const key = JSON.stringify([token, studyId, revision]);
  const reload = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    if (!enabled || !token) return;
    const controller = new AbortController();
    Promise.all([
      listVisitConfirmations(token, studyId, controller.signal),
      listRescheduleRequests(token, studyId, controller.signal),
    ]).then(([confirmations, requests]) => {
      if (!controller.signal.aborted) setLoad({ key, confirmations, requests, error: null });
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        const message = handleError(error);
        setLoad({ key, confirmations: [], requests: [], error: message ?? "Não foi possível consultar o RF19." });
      }
    });
    return () => controller.abort();
  }, [enabled, token, studyId, key, handleError]);

  const current = enabled && load?.key === key ? load : null;
  return {
    confirmations: current?.confirmations ?? [],
    requests: current?.requests ?? [],
    loading: enabled && !current,
    ready: Boolean(current && !current.error),
    error: current?.error ?? null,
    reload,
  };
}
