import { useEffect, useState } from "react";
import { apiRequest } from "../../../shared/api/apiClient";
import { useAuth } from "../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../studies/context/StudiesContext";
import type { Study } from "../../studies/types";
import type { PageResponse } from "../../users/services/usersApi";

type Load = { key: string; studies: Study[]; error: string | null };

// Estudos que o usuário pode escolher no relatório. A lista de `useStudies` é paginada (só a página
// atual), então na sessão real buscamos uma página maior (até 100 estudos) com o mesmo endpoint
// de estudos, que já devolve apenas os estudos autorizados. Na demo, usa os estudos em memória.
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
    apiRequest<PageResponse<Study>>("/api/studies?page=0&size=100", {
      token,
      signal: controller.signal,
    })
      .then((page) => {
        if (!controller.signal.aborted) setLoad({ key, studies: page.content, error: null });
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