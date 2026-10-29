import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import type { Candidate, CandidateInput } from "../types";
import { CandidatesContext } from "./CandidatesContext";

// Não usa localStorage e não chama a API: somente simulação para a Task #3613.
// O provider é desmontado no logout (fica dentro da área autenticada).
export function CandidatesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  // Trocar o perfil no painel DEV reinicia os candidatos daquela sessão.
  return <CandidatesSessionStore key={user?.id ?? "anonymous"}>{children}</CandidatesSessionStore>;
}

function CandidatesSessionStore({ children }: { children: ReactNode }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  const createCandidate = useCallback((input: CandidateInput): Candidate => {
    const newCandidate: Candidate = {
      ...input,
      id: `temp-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    setCandidates((current) => [newCandidate, ...current]);
    return newCandidate;
  }, []);

  const updateCandidate = useCallback((id: string, input: CandidateInput) => {
    setCandidates((current) => current.map((candidate) =>
      candidate.id === id ? { ...candidate, ...input } : candidate
    ));
  }, []);

  const findCandidate = useCallback((id: string) =>
    candidates.find((candidate) => candidate.id === id), [candidates]);

  const value = useMemo(() => ({
    candidates, findCandidate, createCandidate, updateCandidate,
  }), [candidates, findCandidate, createCandidate, updateCandidate]);

  return <CandidatesContext.Provider value={value}>{children}</CandidatesContext.Provider>;
}
