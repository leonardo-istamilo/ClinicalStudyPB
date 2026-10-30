import { useCallback, useEffect, useState, type ReactNode } from "react";
import { canAccessRole, routePermissions } from "../../auth/access";
import { useAuth } from "../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import type { AuthUser } from "../../auth/types";
import { mockStudies } from "../data/mockStudies";
import { getDemoNextStatuses, statusApiEnabled } from "../studyTransitions";
import { putStudyStatus } from "../services/StudyStatusApi";
import {
  getStudy,
  listResearchers,
  listStudies,
  postStudy,
  putStudy,
} from "../services/StudiesApi";
import type {
  ResponsibleOption,
  Study,
  StudyRequest,
  StudyStatus,
} from "../types";
import { StudiesContext } from "./StudiesContext";

const PAGE_SIZE = 10;

function demoOptions(user: AuthUser | null): ResponsibleOption[] {
  if (user?.role === "PESQUISADOR") return [{ id: user.id, name: user.name }];
  const unique = new Map<string, ResponsibleOption>();
  for (const study of mockStudies)
    unique.set(study.responsible.id, study.responsible);
  return [...unique.values()];
}

export function StudiesProvider({ children }: { children: ReactNode }) {
  const { token, isDemo, isAuthenticated, user } = useAuth();
  const handleError = useApiErrorHandler();
  const [realStudies, setRealStudies] = useState<Study[]>([]);
  const [demoRecords, setDemoRecords] = useState<Study[]>(() =>
    mockStudies.map((study) => ({
      ...study,
      responsible: { ...study.responsible },
    })),
  );
  const studies = isDemo ? demoRecords : realStudies;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  // PARTICIPANTE não pode listar estudos: evita um 403 e o redirecionamento indevido.
  const canList = canAccessRole(user?.role, routePermissions.studies);

  const fetchPage = useCallback(
    async (requestedPage: number, signal?: AbortSignal) => {
      if (isDemo) return;
      if (!isAuthenticated || !token || !canList) return;
      const data = await listStudies(token, requestedPage, PAGE_SIZE, signal);
      if (signal?.aborted) return;
      setRealStudies(data.content);
      setTotalElements(data.totalElements);
      setTotalPages(data.totalPages);
    },
    [isDemo, isAuthenticated, token, canList],
  );

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        await fetchPage(page, controller.signal);
      } catch (err) {
        if (!controller.signal.aborted) setError(handleError(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [page, fetchPage, handleError]);

  const refreshStudies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchPage(page);
    } catch (err) {
      setError(handleError(err));
    } finally {
      setLoading(false);
    }
  }, [fetchPage, page, handleError]);

  const findStudyById = useCallback(
    async (id: string): Promise<Study | undefined> => {
      const found = studies.find((study) => study.id === id);
      if (found || isDemo) return found;
      if (!token) throw new Error("Sessão ausente.");
      return getStudy(token, id);
    },
    [studies, isDemo, token],
  );

  // ADMIN escolhe entre os pesquisadores ativos; PESQUISADOR é o próprio responsável.
  // (GET /api/users é exclusivo de ADMIN.)
  const getResponsibleOptions = useCallback(async (): Promise<
    ResponsibleOption[]
  > => {
    if (isDemo) return demoOptions(user);
    if (!token || !user) throw new Error("Sessão ausente.");
    if (user.role === "ADMIN") return listResearchers(token);
    return [{ id: user.id, name: user.name }];
  }, [isDemo, token, user]);

  const createStudy = useCallback(
    async (input: StudyRequest) => {
      if (isDemo) {
        const responsible = demoOptions(user).find(
          (o) => o.id === input.responsibleId,
        ) ?? {
          id: input.responsibleId,
          name: "Responsável",
        };
        setDemoRecords((current) => [
          {
            id: `demo-${Date.now()}`,
            title: input.title,
            objective: input.objective,
            responsible,
            startDate: input.startDate,
            endDate: input.endDate,
            participantLimit: input.participantLimit,
            status: "PLANEJAMENTO",
          },
          ...current,
        ]);
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      await postStudy(token, input);
      setPage(0);
      // Consulta novamente após a gravação. A API ordena do mais recente para o mais antigo.
      const data = await listStudies(token, 0, PAGE_SIZE);
      setRealStudies(data.content);
      setTotalElements(data.totalElements);
      setTotalPages(data.totalPages);
    },
    [isDemo, token, user],
  );

  const updateStudy = useCallback(
    async (id: string, input: StudyRequest) => {
      if (isDemo) {
        const responsible = demoOptions(user).find(
          (o) => o.id === input.responsibleId,
        );
        setDemoRecords((current) =>
          current.map((study) =>
            study.id === id
              ? {
                  ...study,
                  title: input.title,
                  objective: input.objective,
                  responsible: responsible ?? study.responsible,
                  startDate: input.startDate,
                  endDate: input.endDate,
                  participantLimit: input.participantLimit,
                }
              : study,
          ),
        );
        return;
      }
      if (!token) throw new Error("Sessão ausente.");
      const updated = await putStudy(token, id, input);
      setRealStudies((current) =>
        current.map((study) => (study.id === id ? updated : study)),
      );
    },
    [isDemo, token, user],
  );

  const changeStudyStatus = useCallback(
    async (id: string, target: StudyStatus) => {
      if (isDemo) {
        const currentStudy = demoRecords.find((study) => study.id === id);
        if (!currentStudy) throw new Error("Estudo não encontrado.");
        if (!getDemoNextStatuses(currentStudy.status).includes(target)) {
          throw new Error("Transição não permitida na simulação.");
        }
        setDemoRecords((current) =>
          current.map((study) =>
            study.id === id ? { ...study, status: target } : study,
          ),
        );
        return;
      }
      if (!isAuthenticated || !token) throw new Error("Sessão ausente.");
      if (!statusApiEnabled) {
        throw new Error(
          "API de mudança de estado ainda não habilitada. Aguarde a confirmação do endpoint RF07.",
        );
      }
      // Nenhuma atualização otimista: só alteramos a interface após a API confirmar.
      await putStudyStatus(token, id, target);
      // API respondeu 2xx: aplica o novo estado sem depender de um GET adicional.
      // Na integracao final, a resposta exata deve ser alinhada com a Task #3605.
      setRealStudies((current) =>
        current.map((study) =>
          study.id === id ? { ...study, status: target } : study,
        ),
      );
    },
    [isDemo, demoRecords, isAuthenticated, token],
  );

  return (
    <StudiesContext.Provider
      value={{
        studies,
        loading,
        error,
        page,
        totalElements: isDemo ? studies.length : totalElements,
        totalPages: isDemo ? 1 : totalPages,
        setPage,
        refreshStudies,
        findStudyById,
        getResponsibleOptions,
        createStudy,
        updateStudy,
        changeStudyStatus,
      }}
    >
      {children}
    </StudiesContext.Provider>
  );
}
