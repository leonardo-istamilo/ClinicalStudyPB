import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import type { Candidate, CandidateInput } from "../types";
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
import { CandidatesContext } from "./CandidatesContext";

// Não usa localStorage e não chama a API: somente simulação para a Task #3613.
// O provider é desmontado no logout (fica dentro da área autenticada).
export function CandidatesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  // Trocar o perfil no painel DEV reinicia os candidatos daquela sessão.
  return (
    <CandidatesSessionStore
      key={user?.id ?? "anonymous"}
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
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [consents, setConsents] = useState<Record<string, SimulatedConsent>>(
    {},
  );
  const [evaluations, setEvaluations] = useState<
    Record<string, LocalEligibilityEvaluation>
  >({});

  const createCandidate = useCallback((input: CandidateInput): Candidate => {
    const newCandidate: Candidate = {
      ...input,
      id: `temp-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    setCandidates((current) => [newCandidate, ...current]);
    return newCandidate;
  }, []);

  const updateCandidate = useCallback(
    (id: string, input: CandidateInput) => {
      // O registro de consentimento pertence ao par candidato/estudo.
      // Nunca o mantenha ao trocar o vinculo com o estudo.
      if (
        candidates.some(
          (candidate) =>
            candidate.id === id && candidate.studyId !== input.studyId,
        )
      ) {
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
      }
      setCandidates((current) =>
        current.map((candidate) =>
          candidate.id === id ? { ...candidate, ...input } : candidate,
        ),
      );
    },
    [candidates],
  );

  const getConsent = useCallback(
    (candidateId: string) => consents[candidateId],
    [consents],
  );

  const recordConsent = useCallback(
    (candidateId: string, draft: ConsentDraft): SimulatedConsent => {
      const candidate = candidates.find((item) => item.id === candidateId);
      if (!candidate) throw new Error("Candidato não encontrado nesta sessão.");
      if (consents[candidateId])
        throw new Error(
          "Já existe um consentimento simulado para este candidato.",
        );
      if (Object.keys(validateConsentDraft(draft)).length > 0) {
        throw new Error("Confira os dados do consentimento simulado.");
      }
      const record: SimulatedConsent = {
        candidateId,
        studyId: candidate.studyId,
        recordedAt: new Date().toISOString(),
        recordedById,
        observations: normalizeConsentObservations(draft.observations),
        kind: "SIMULATED",
      };
      setConsents((current) => ({ ...current, [candidateId]: record }));
      return record;
    },
    [candidates, consents, recordedById],
  );

  const getEvaluation = useCallback(
    (candidateId: string) => evaluations[candidateId],
    [evaluations],
  );

  const saveEvaluation = useCallback(
    (
      candidateId: string,
      criteria: StudyCriterion[],
      answers: Record<string, string>,
    ) => {
      const candidate = candidates.find((item) => item.id === candidateId);
      if (!candidate) throw new Error("Candidato não encontrado nesta sessão.");
      if (
        criteria.some((criterion) => criterion.studyId !== candidate.studyId)
      ) {
        throw new Error("Os critérios não pertencem ao estudo do candidato.");
      }
      if (Object.keys(validateEligibilityAnswers(criteria, answers)).length) {
        throw new Error(
          "Preencha todos os critérios válidos antes de registrar.",
        );
      }
      setEvaluations((current) => ({
        ...current,
        [candidateId]: {
          candidateId,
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

  const findCandidate = useCallback(
    (id: string) => candidates.find((candidate) => candidate.id === id),
    [candidates],
  );

  const value = useMemo(
    () => ({
      candidates,
      findCandidate,
      createCandidate,
      updateCandidate,
      getConsent,
      recordConsent,
      simulatedConsentCount: Object.keys(consents).length,
      getEvaluation,
      saveEvaluation,
    }),
    [
      candidates,
      findCandidate,
      createCandidate,
      updateCandidate,
      getConsent,
      recordConsent,
      consents,
      getEvaluation,
      saveEvaluation,
    ],
  );

  return (
    <CandidatesContext.Provider value={value}>
      {children}
    </CandidatesContext.Provider>
  );
}
