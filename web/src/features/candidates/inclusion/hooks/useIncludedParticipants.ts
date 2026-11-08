import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../../../../shared/api/apiErrors";
import type { Candidate } from "../../types";
import {
  listIncludedParticipants,
  type IncludedParticipantResponse,
} from "../services/IncludedParticipantsApi";

export type InclusionLookup =
  | { status: "loading" }
  | { status: "included"; participant: IncludedParticipantResponse }
  | { status: "not_included" }
  | { status: "error"; message: string };

type StudyLoad =
  | { status: "ready"; participants: IncludedParticipantResponse[] }
  | { status: "error"; message: string };

type Snapshot = { key: string; byStudy: Record<string, StudyLoad> };

/** Consulta a API uma vez por estudo, mesmo com muitos candidatos no estudo.
 * Mantém erro separado de "não incluído" e cancela consultas antigas. */
export function useIncludedParticipants(
  candidates: Candidate[],
  token: string | null,
  enabled: boolean,
) {
  const [version, setVersion] = useState(0);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const signature = [...new Set(candidates.map((c) => c.studyId))].sort().join("|");
  const active = enabled && Boolean(token);
  const key = `${token ?? ""}|${signature}|${version}`;

  useEffect(() => {
    if (!active || !token) return;
    const controller = new AbortController();
    const studies = signature ? signature.split("|") : [];
    void (async () => {
      const byStudy: Record<string, StudyLoad> = {};
      for (let index = 0; index < studies.length; index += 4) {
        const batch = studies.slice(index, index + 4);
        const results = await Promise.allSettled(
          batch.map((studyId) =>
            listIncludedParticipants(token, studyId, controller.signal),
          ),
        );
        if (controller.signal.aborted) return;
        results.forEach((result, position) => {
          byStudy[batch[position]] = result.status === "fulfilled"
            ? { status: "ready", participants: result.value }
            : { status: "error", message: getErrorMessage(result.reason) };
        });
      }
      if (!controller.signal.aborted) setSnapshot({ key, byStudy });
    })();
    return () => controller.abort();
  }, [active, token, key, signature]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const ready = active && snapshot?.key === key;
  const byStudy = ready && snapshot ? snapshot.byStudy : {};

  function lookup(studyId: string, candidateId: string): InclusionLookup {
    if (!active || !ready) return { status: "loading" };
    const study = byStudy[studyId];
    if (!study) return { status: "loading" };
    if (study.status === "error") return { status: "error", message: study.message };
    const found = study.participants.find((item) => item.candidateId === candidateId);
    return found
      ? { status: "included", participant: found }
      : { status: "not_included" };
  }

  const studies = Object.values(byStudy);
  const errorCount = studies.filter((entry) => entry.status === "error").length;
  const includedCount = studies.reduce(
    (total, entry) => total + (entry.status === "ready" ? entry.participants.length : 0),
    0,
  );
  return {
    lookup,
    refresh,
    loading: active && !ready,
    includedCount,
    errorCount,
  };
}
