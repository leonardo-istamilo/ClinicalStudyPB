import { createContext, useContext } from "react";
import type { Candidate, CandidateInput } from "../types";
import type { Study } from "../../studies/types";
import type { ConsentDraft } from "../consent/consentValidation";
import type { SimulatedConsent } from "../consent/types";
import type { LocalEligibilityEvaluation, StudyCriterion } from "../eligibility/types";
import type { LocalInclusionPreview } from "../inclusion/types";

export type CandidatesStore = {
  candidates: Candidate[];
  loadingCandidates: boolean;
  candidatesError: string | null;
  studies: Study[];
  loadingStudies: boolean;
  studiesError: string | null;
  studiesTruncated: boolean;
  refreshCandidates: () => void;
  findCandidate: (id: string) => Candidate | undefined;
  /** Simulação DEV somente; não usar para cadastro real. */
  createCandidate: (input: CandidateInput) => Candidate;
  /** POST real quando autenticado, simulação em modo DEV. */
  registerCandidate: (input: CandidateInput) => Promise<Candidate>;
  /** Edição apenas DEV; PUT de candidatos não existe no backend RF08. */
  updateCandidate: (id: string, input: CandidateInput) => void;
  getConsent: (candidateId: string) => SimulatedConsent | undefined;
  recordConsent: (candidateId: string, draft: ConsentDraft) => SimulatedConsent;
  simulatedConsentCount: number;
  getEvaluation: (candidateId: string) => LocalEligibilityEvaluation | undefined;
  saveEvaluation: (candidateId: string, criteria: StudyCriterion[], answers: Record<string, string>) => void;
  getInclusionPreview: (candidateId: string) => LocalInclusionPreview | undefined;
  prepareInclusionPreview: (candidateId: string, criteria: StudyCriterion[]) => LocalInclusionPreview;
};

export const CandidatesContext = createContext<CandidatesStore | null>(null);

export function useCandidates(): CandidatesStore {
  const context = useContext(CandidatesContext);
  if (!context) throw new Error("useCandidates requer CandidatesProvider.");
  return context;
}
