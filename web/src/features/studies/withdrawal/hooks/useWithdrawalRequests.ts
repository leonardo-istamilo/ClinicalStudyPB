import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { listWithdrawalRequests, type WithdrawalRequestResponse } from "../services/withdrawalRequestsApi";

type Load = { key: string; requests: WithdrawalRequestResponse[]; error: string | null };

/** Não cria solicitações fictícias no modo demo nem reutiliza dados de outro estudo/sessão. */
export function useWithdrawalRequests(studyId: string) {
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
    listWithdrawalRequests(token, studyId, controller.signal)
      .then((requests) => {
        if (!controller.signal.aborted) setLoad({ key, requests, error: null });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          const message = handleError(error);
          setLoad({ key, requests: [], error: message ?? "Não foi possível consultar as solicitações." });
        }
      });
    return () => controller.abort();
  }, [enabled, token, studyId, key, handleError]);

  const current = enabled && load?.key === key ? load : null;
  return {
    requests: current?.requests ?? [],
    loading: enabled && !current,
    error: current?.error ?? null,
    ready: isDemo || Boolean(current && !current.error),
    reload,
  };
}
