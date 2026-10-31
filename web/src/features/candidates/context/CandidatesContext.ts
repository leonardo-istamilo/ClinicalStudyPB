import { createContext, useContext } from "react";
import type { Candidate, CandidateInput } from "../types";
import type { ConsentDraft } from "../consent/consentValidation";
import type { SimulatedConsent } from "../consent/types";

export type CandidatesStore = {
  candidates: Candidate[];
  findCandidate: (id: string) => Candidate | undefined;
  createCandidate: (input: CandidateInput) => Candidate;
  updateCandidate: (id: string, input: CandidateInput) => void;
  getConsent: (candidateId: string) => SimulatedConsent | undefined;
  recordConsent: (candidateId: string, draft: ConsentDraft) => SimulatedConsent;
  simulatedConsentCount: number;
};

export const CandidatesContext = createContext<CandidatesStore | null>(null);

export function useCandidates(): CandidatesStore {
  const context = useContext(CandidatesContext);
  if (!context) throw new Error("useCandidates requer CandidatesProvider.");
  return context;
}
