import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../auth/context/AuthContext";
import { listStudyCriteria } from "../services/StudyCriteriaApi";
import type { StudyCriterion } from "../types";

export function demoStudyCriteria(studyId: string): StudyCriterion[] {
  if (!studyId) return [];
  return [
    { id: `${studyId}-incl-1`, studyId, type: "INCLUSAO", order: 1, description: "Possui idade mínima definida no protocolo fictício?" },
    { id: `${studyId}-incl-2`, studyId, type: "INCLUSAO", order: 2, description: "Concorda em seguir as visitas previstas (simulação)?" },
    { id: `${studyId}-excl-1`, studyId, type: "EXCLUSAO", order: 1, description: "Apresenta fator de exclusão fictício do protocolo?" },
  ];
}

type State = { key: string; criteria: StudyCriterion[]; error: string | null };

export function useStudyCriteria(studyId: string) {
  const { isDemo, token } = useAuth();
  const [requestNumber, setRequestNumber] = useState(0);
  const [state, setState] = useState<State | null>(null);
  const key = `${studyId}:${token ?? ""}:${requestNumber}`;
  const demo = useMemo(() => demoStudyCriteria(studyId), [studyId]);

  useEffect(() => {
    if (isDemo || !token || !studyId) return;
    const controller = new AbortController();
    void listStudyCriteria(token, studyId, controller.signal)
      .then((criteria) => {
        if (!controller.signal.aborted) setState({ key, criteria, error: null });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({
          key, criteria: [],
          error: "Não foi possível carregar os critérios RF05 do backend. Verifique o login e tente novamente.",
        });
      });
    return () => controller.abort();
  }, [isDemo, token, studyId, key]);

  if (isDemo) return { criteria: demo, loading: false, error: null, reload: () => setRequestNumber((n) => n + 1) };
  if (!token || !studyId) return { criteria: [] as StudyCriterion[], loading: false, error: "Sessão autenticada ou estudo não disponível.", reload: () => setRequestNumber((n) => n + 1) };
  return {
    criteria: state?.key === key ? state.criteria : [] as StudyCriterion[],
    loading: state?.key !== key,
    error: state?.key === key ? state.error : null,
    reload: () => setRequestNumber((n) => n + 1),
  };
}
