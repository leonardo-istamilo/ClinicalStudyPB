import { createContext, useContext } from "react";
import type { Candidate, CandidateInput } from "../types";

export type CandidatesStore = {
  candidates: Candidate[];
  findCandidate: (id: string) => Candidate | undefined;
  createCandidate: (input: CandidateInput) => Candidate;
  updateCandidate: (id: string, input: CandidateInput) => void;
};

export const CandidatesContext = createContext<CandidatesStore | null>(null);

export function useCandidates(): CandidatesStore {
  const context = useContext(CandidatesContext);
  if (!context) throw new Error("useCandidates requer CandidatesProvider.");
  return context;
}
