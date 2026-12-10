import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { buildDemoIndicators } from "../data/demoIndicators";
import { getStudyIndicators } from "../services/indicatorsApi";
import type { StudyIndicators } from "../types";

type Load = { key: string; indicators: StudyIndicators | null; error: string | null };

type StudyIndicatorsState = {
  indicators: StudyIndicators | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

// Indicadores do estudo escolhido.
// Sessão real: GET /api/studies/{studyId}/indicators, refeito sempre que o estudo muda ou que a
// pessoa pede para atualizar. Falha de consulta fica em `error` e nunca vira "sem registros": um
// painel vazio só existe quando a API responde com todos os totais em zero.
// Sessão demo: indicadores fictícios, sem chamar a API.
export function useStudyIndicators(studyId: string, participantLimit: number): StudyIndicatorsState {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const [reloadCounter, setReloadCounter] = useState(0);
  const [load, setLoad] = useState<Load | null>(null);
  const [demoGeneratedAt, setDemoGeneratedAt] = useState(() => new Date().toISOString());

  const real = Boolean(token) && !isDemo && Boolean(studyId);
  const key = `${token ?? ""}|${studyId}|${reloadCounter}`;

  useEffect(() => {
    if (!real || !token) return;
    const controller = new AbortController();
    getStudyIndicators(token, studyId, controller.signal)
      .then((indicators) => {
        if (!controller.signal.aborted) setLoad({ key, indicators, error: null });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setLoad({ key, indicators: null, error: handleError(err) });
      });
    return () => controller.abort();
  }, [real, token, studyId, key, handleError]);

  const demoIndicators = useMemo(
    () => (isDemo && studyId ? buildDemoIndicators(studyId, participantLimit, demoGeneratedAt) : null),
    [isDemo, studyId, participantLimit, demoGeneratedAt],
  );

  const reload = () => {
    setReloadCounter((value) => value + 1);
    setDemoGeneratedAt(new Date().toISOString());
  };

  if (!real) return { indicators: demoIndicators, loading: false, error: null, reload };

  const loaded = load?.key === key;
  return {
    indicators: loaded ? load.indicators : null,
    loading: !loaded,
    error: loaded ? load.error : null,
    reload,
  };
}
