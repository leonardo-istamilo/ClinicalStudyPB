import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { canAccessRole, routePermissions } from "../../auth/access";
import { getErrorMessage } from "../../../shared/api/apiErrors";
import type { Candidate, CandidateInput } from "../types";
import { useCandidateStudyOptions } from "../hooks/useCandidateStudyOptions";
import {
  fromCandidateApi,
  listCandidatesByStudy,
  postCandidate,
  toCandidatePayload,
} from "../services/CandidatesApi";
import {
  normalizeConsentObservations,
  validateConsentDraft,
  type ConsentDraft,
} from "../consent/consentValidation";
import type { SimulatedConsent } from "../consent/types";
import type {
  LocalEligibilityEvaluation,
  StudyCriterion,
} from "../eligibility/types";
import {
  criteriaSignature,
  normalizeEligibilityAnswers,
  validateEligibilityAnswers,
} from "../eligibility/eligibilityValidation";
import type { LocalInclusionPreview } from "../inclusion/types";
import { assessInclusionPreview } from "../inclusion/inclusionValidation";
import { CandidatesContext } from "./CandidatesContext";

export function CandidatesProvider({ children }: { children: ReactNode }) {
  const { user, isDemo } = useAuth();
  // Troca de usuário/modo reinicia as prévias temporárias de RF09/10/11.
  return (
    <CandidatesSessionStore
      key={`${user?.id ?? "anonymous"}:${isDemo ? "demo" : "real"}`}
      recordedById={user?.id ?? "anonymous"}
    >
      {children}
    </CandidatesSessionStore>
  );
}

function CandidatesSessionStore({
  children,
  recordedById,
}: {
  children: ReactNode;
  recordedById: string;
}) {
  const { token, isDemo, user } = useAuth();
  const realSession = Boolean(token) && !isDemo;
  const allowedToRead = canAccessRole(
    user?.role,
    routePermissions.candidatesRead,
  );
  const allowedToWrite = canAccessRole(
    user?.role,
    routePermissions.candidatesWrite,
  );
  const {
    studies,
    loading: loadingStudies,
    error: studiesError,
    truncated: studiesTruncated,
    reload: reloadStudies,
  } = useCandidateStudyOptions();
  const [demoRecords, setDemoRecords] = useState<Candidate[]>([]);
  const [realRecords, setRealRecords] = useState<Candidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [candidatesError, setCandidatesError] = useState<string | null>(null);
  const [reloadCounter, setReloadCounter] = useState(0);
  const candidates = realSession ? realRecords : demoRecords;

  const [consents, setConsents] = useState<Record<string, SimulatedConsent>>(
    {},
  );
  const [evaluations, setEvaluations] = useState<
    Record<string, LocalEligibilityEvaluation>
  >({});
  const [inclusionPreviews, setInclusionPreviews] = useState<
    Record<string, LocalInclusionPreview>
  >({});

  const refreshCandidates = useCallback(() => {
    reloadStudies?.();
    setReloadCounter((i) => i + 1);
  }, [reloadStudies]);

  // Não existe GET /api/candidates: obter candidatos de cada estudo via RF08.
  // Limita concorrência a quatro requisições, e não oculta falhas parciais.
  useEffect(() => {
    const controller = new AbortController();

    // Agenda as atualizações após a execução síncrona do effect.
    // Evita react-hooks/set-state-in-effect sem alterar o contrato da API.
    void Promise.resolve().then(async () => {
      if (controller.signal.aborted) return;
      if (!realSession || !allowedToRead) {
        setLoadingCandidates(false);
        setCandidatesError(null);
        return;
      }
      if (loadingStudies) {
        setLoadingCandidates(true);
        return;
      }
      if (studiesError) {
        setCandidatesError(
          "Não foi possível carregar os estudos necessários à consulta de candidatos.",
        );
        setLoadingCandidates(false);
        return;
      }
      if (!token) return;

      setLoadingCandidates(true);
      setCandidatesError(null);
      const records: Candidate[] = [];
      let failures = 0;
      try {
        for (let index = 0; index < studies.length; index += 4) {
          const batch = studies.slice(index, index + 4);
          const results = await Promise.allSettled(
            batch.map((study) =>
              listCandidatesByStudy(token, study.id, controller.signal),
            ),
          );
          if (controller.signal.aborted) return;
          results.forEach((result, j) => {
            if (result.status === "fulfilled") {
              records.push(
                ...result.value.map((candidate) =>
                  fromCandidateApi(candidate, batch[j].title),
                ),
              );
            } else {
              failures += 1;
            }
          });
        }
        if (controller.signal.aborted) return;
        if (failures < studies.length || studies.length === 0)
          setRealRecords(records);
        if (failures > 0)
          setCandidatesError(
            `Falha ao consultar candidatos em ${failures} estudo(s). A listagem pode estar incompleta.`,
          );
      } catch (error: unknown) {
        if (!controller.signal.aborted)
          setCandidatesError(getErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) setLoadingCandidates(false);
      }
    });

    return () => controller.abort();
  }, [
    realSession,
    allowedToRead,
    token,
    loadingStudies,
    studiesError,
    studies,
    reloadCounter,
  ]);

  // Mantido apenas para os protótipos e testes em DEV.
  const createCandidate = useCallback(
    (input: CandidateInput): Candidate => {
      if (realSession)
        throw new Error("Cadastro real deve utilizar a API RF08.");
      const candidate: Candidate = {
        ...input,
        code: input.code.trim().toUpperCase(),
        name: input.name.trim(),
        id: `temp-${crypto.randomUUID()}`,
        createdAt: new Date().toISOString(),
        status: "CADASTRADO",
      };
      setDemoRecords((current) => [candidate, ...current]);
      return candidate;
    },
    [realSession],
  );

  const registerCandidate = useCallback(
    async (input: CandidateInput): Promise<Candidate> => {
      if (!realSession) return createCandidate(input);
      if (!token || !allowedToWrite)
        throw new Error("Seu perfil não pode cadastrar candidatos.");
      const saved = await postCandidate(
        token,
        input.studyId,
        toCandidatePayload(input),
      );
      const candidate = fromCandidateApi(saved, input.studyTitle);
      // A resposta do POST já confirma a gravação. Não realizar GET adicional que possa
      // falhar e dar a falsa impressão de que o POST não foi concluído.
      setRealRecords((current) => [
        candidate,
        ...current.filter((item) => item.id !== candidate.id),
      ]);
      return candidate;
    },
    [realSession, token, allowedToWrite, createCandidate],
  );

  const updateCandidate = useCallback(
    (id: string, input: CandidateInput) => {
      if (realSession)
        throw new Error(
          "Edição indisponível: a API RF08 não possui PUT de candidatos.",
        );
      const previous = demoRecords.find((candidate) => candidate.id === id);
      if (previous && previous.studyId !== input.studyId) {
        setConsents((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        });
        setEvaluations((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        });
        setInclusionPreviews((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        });
      }
      setDemoRecords((current) =>
        current.map((candidate) =>
          candidate.id === id ? { ...candidate, ...input } : candidate,
        ),
      );
    },
    [realSession, demoRecords],
  );

  const findCandidate = useCallback(
    (id: string) => candidates.find((candidate) => candidate.id === id),
    [candidates],
  );
  const getConsent = useCallback((id: string) => consents[id], [consents]);
  const recordConsent = useCallback(
    (id: string, draft: ConsentDraft): SimulatedConsent => {
      const candidate = candidates.find((item) => item.id === id);
      if (!candidate) throw new Error("Candidato não encontrado nesta sessão.");
      if (consents[id])
        throw new Error(
          "Já existe um consentimento simulado para este candidato.",
        );
      if (Object.keys(validateConsentDraft(draft)).length > 0)
        throw new Error("Confira os dados do consentimento simulado.");
      const record: SimulatedConsent = {
        candidateId: id,
        studyId: candidate.studyId,
        recordedAt: new Date().toISOString(),
        recordedById,
        observations: normalizeConsentObservations(draft.observations),
        kind: "SIMULATED",
      };
      setConsents((current) => ({ ...current, [id]: record }));
      return record;
    },
    [candidates, consents, recordedById],
  );

  const getEvaluation = useCallback(
    (id: string) => evaluations[id],
    [evaluations],
  );
  const saveEvaluation = useCallback(
    (
      id: string,
      criteria: StudyCriterion[],
      answers: Record<string, string>,
    ) => {
      const candidate = candidates.find((item) => item.id === id);
      if (!candidate) throw new Error("Candidato não encontrado nesta sessão.");
      if (criteria.some((criterion) => criterion.studyId !== candidate.studyId))
        throw new Error("Os critérios não pertencem ao estudo do candidato.");
      if (Object.keys(validateEligibilityAnswers(criteria, answers)).length)
        throw new Error(
          "Preencha todos os critérios válidos antes de registrar.",
        );
      setInclusionPreviews((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      setEvaluations((current) => ({
        ...current,
        [id]: {
          candidateId: id,
          studyId: candidate.studyId,
          recordedAt: new Date().toISOString(),
          recordedById,
          criteriaSignature: criteriaSignature(criteria),
          answers: normalizeEligibilityAnswers(criteria, answers),
          kind: "LOCAL_PREVIEW",
        },
      }));
    },
    [candidates, recordedById],
  );

  const getInclusionPreview = useCallback(
    (id: string) => inclusionPreviews[id],
    [inclusionPreviews],
  );
  const prepareInclusionPreview = useCallback(
    (id: string, criteria: StudyCriterion[]): LocalInclusionPreview => {
      const candidate = candidates.find((item) => item.id === id);
      if (!candidate) throw new Error("Candidato não encontrado nesta sessão.");
      const assessment = assessInclusionPreview(
        candidate,
        consents[id],
        evaluations[id],
        criteria,
      );
      if (!assessment.ready) throw new Error(assessment.issues.join(" "));
      const signature = criteriaSignature(criteria);
      const previous = inclusionPreviews[id];
      if (
        previous &&
        previous.studyId === candidate.studyId &&
        previous.criteriaSignature === signature
      )
        throw new Error(
          "Já existe uma prévia de solicitação para esta avaliação local.",
        );
      const preview: LocalInclusionPreview = {
        candidateId: id,
        studyId: candidate.studyId,
        recordedAt: new Date().toISOString(),
        recordedById,
        criteriaSignature: signature,
        kind: "LOCAL_PREVIEW",
      };
      setInclusionPreviews((current) => ({ ...current, [id]: preview }));
      return preview;
    },
    [candidates, consents, evaluations, inclusionPreviews, recordedById],
  );

  const value = useMemo(
    () => ({
      candidates,
      loadingCandidates,
      candidatesError,
      studies,
      loadingStudies,
      studiesError,
      studiesTruncated,
      refreshCandidates,
      findCandidate,
      createCandidate,
      registerCandidate,
      updateCandidate,
      getConsent,
      recordConsent,
      simulatedConsentCount: Object.keys(consents).length,
      getEvaluation,
      saveEvaluation,
      getInclusionPreview,
      prepareInclusionPreview,
    }),
    [
      candidates,
      loadingCandidates,
      candidatesError,
      studies,
      loadingStudies,
      studiesError,
      studiesTruncated,
      refreshCandidates,
      findCandidate,
      createCandidate,
      registerCandidate,
      updateCandidate,
      consents,
      getConsent,
      recordConsent,
      getEvaluation,
      saveEvaluation,
      getInclusionPreview,
      prepareInclusionPreview,
    ],
  );

  return (
    <CandidatesContext.Provider value={value}>
      {children}
    </CandidatesContext.Provider>
  );
}
