import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../../../../shared/api/apiErrors";
import type { Candidate } from "../../types";
import {
  findCandidateConsent,
  type CandidateConsentResponse,
} from "../services/CandidateConsentApi";

type ConsentLookup =
  | { status: "loading" }
  | { status: "registered"; consent: CandidateConsentResponse }
  | { status: "none" }
  | { status: "error"; message: string };

type Snapshot = {
  key: string;
  entries: Record<string, ConsentLookup>;
};

/** O backend oferece GET individual; consultar em lotes de até quatro requisições. */
export function useCandidateConsents(
  candidates: Candidate[],
  token: string | null,
  enabled: boolean,
) {
  const [version, setVersion] = useState(0);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const ids = candidates.map((candidate) => `${candidate.studyId}:${candidate.id}`).join("|");
  const key = `${token ?? ""}|${ids}|${version}`;
  const active = enabled && !!token;

  useEffect(() => {
    if (!active || !token) return;
    const controller = new AbortController();
    // Deliberações de carregamento assíncronas; evita setState síncrono no effect.
    void (async () => {
      const entries: Record<string, ConsentLookup> = {};
      for (let i = 0; i < candidates.length; i += 4) {
        const batch = candidates.slice(i, i + 4);
        const results = await Promise.allSettled(
          batch.map((c) =>
            findCandidateConsent(token, c.studyId, c.id, controller.signal),
          ),
        );
        if (controller.signal.aborted) return;
        results.forEach((result, index) => {
          const id = batch[index].id;
          entries[id] =
            result.status === "rejected"
              ? { status: "error", message: getErrorMessage(result.reason) }
              : result.value
                ? { status: "registered", consent: result.value }
                : { status: "none" };
        });
      }
      if (!controller.signal.aborted) setSnapshot({ key, entries });
    })();
    return () => controller.abort();
    // Alterações nos candidatos ou sessão cancelam as consultas anteriores.
  }, [key, active, token, candidates]);

  const refresh = useCallback(() => setVersion((current) => current + 1), []);
  const ready = active && snapshot?.key === key;
  const entries: Record<string, ConsentLookup> = ready && snapshot ? snapshot.entries : {};
  const lookup = (candidateId: string): ConsentLookup =>
    !active ? { status: "none" } : (entries[candidateId] ?? { status: "loading" });
  const registeredCount = Object.values(entries).filter(
    (item) => item.status === "registered",
  ).length;
  const errorCount = Object.values(entries).filter(
    (item) => item.status === "error",
  ).length;
  return { lookup, refresh, registeredCount, errorCount, loading: active && !ready };
}
