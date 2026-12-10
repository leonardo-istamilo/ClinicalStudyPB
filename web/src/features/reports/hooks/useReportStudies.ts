import { useEffect, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../studies/context/StudiesContext";
import { listStudies } from "../../studies/services/StudiesApi";
import type { Study } from "../../studies/types";

type Load = { key: string; studies: Study[]; error: string | null };

// O painel e o relatório usam todas as páginas da lista de estudos autorizados.
async function loadAuthorizedStudies(token: string, signal: AbortSignal): Promise<Study[]> {
  const size = 100;
  let page = await listStudies(token, 0, size, signal);
  const studies = [...page.content];
  for (let index = 1; index < page.totalPages && !signal.aborted; index++) {
    page = await listStudies(token, index, size, signal);
    studies.push(...page.content);
  }
  return studies;
}

export function useReportStudies() {
  const { token, isDemo } = useAuth();
  const { studies: contextStudies } = useStudies();
  const handleError = useApiErrorHandler();
  const [reloadCounter, setReloadCounter] = useState(0);
  const [load, setLoad] = useState<Load | null>(null);

  const real = Boolean(token) && !isDemo;
  const key = `${token ?? ""}|${reloadCounter}`;

  useEffect(() => {
    if (!real || !token) return;
    const controller = new AbortController();
    loadAuthorizedStudies(token, controller.signal)
      .then((studies) => {
        if (!controller.signal.aborted) setLoad({ key, studies, error: null });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setLoad({ key, studies: [], error: handleError(err) });
      });
    return () => controller.abort();
  }, [real, token, key, handleError]);

  const loaded = load?.key === key;
  return {
    studies: real ? (loaded ? load.studies : []) : contextStudies,
    loading: real && !loaded,
    error: real && loaded ? load.error : null,
    reload: () => setReloadCounter((value) => value + 1),
  };
}
