import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { buildDemoReport } from "../data/demoReport";
import { getStudyReport } from "../services/reportApi";
import type { StudyRecruitmentReport } from "../types";

type Load = { key: string; report: StudyRecruitmentReport | null; error: string | null };

type StudyReportState = {
  report: StudyRecruitmentReport | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

// Relatório do estudo escolhido.
// Sessão real: GET /api/studies/{studyId}/reports/recruitment-follow-up. Falha de consulta fica em
// `error` e nunca vira "sem registros": um relatório vazio só existe quando a API responde com zeros.
// Sessão demo: relatório fictício, sem chamar a API.
export function useStudyReport(studyId: string): StudyReportState {
  const { token, isDemo } = useAuth();
  const handleError = useApiErrorHandler();
  const [reloadCounter, setReloadCounter] = useState(0);
  const [load, setLoad] = useState<Load | null>(null);

  const real = Boolean(token) && !isDemo && Boolean(studyId);
  const key = `${token ?? ""}|${studyId}|${reloadCounter}`;

  useEffect(() => {
    if (!real || !token) return;
    const controller = new AbortController();
    getStudyReport(token, studyId, controller.signal)
      .then((report) => {
        if (!controller.signal.aborted) setLoad({ key, report, error: null });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setLoad({ key, report: null, error: handleError(err) });
      });
    return () => controller.abort();
  }, [real, token, studyId, key, handleError]);

  const demoReport = useMemo(
    () => (isDemo && studyId ? buildDemoReport(studyId) : null),
    [isDemo, studyId],
  );

  const reload = () => setReloadCounter((value) => value + 1);

  if (!real) return { report: demoReport, loading: false, error: null, reload };

  const loaded = load?.key === key;
  return {
    report: loaded ? load.report : null,
    loading: !loaded,
    error: loaded ? load.error : null,
    reload,
  };
}