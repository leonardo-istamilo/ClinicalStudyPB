import { useContext, useEffect, useMemo, useState } from "react";
import { getErrorMessage } from "../../../../../shared/api/apiErrors";
import { useAuth } from "../../../../auth/context/AuthContext";
import { useCandidates } from "../../../../candidates/context/CandidatesContext";
import { listIncludedParticipants } from "../../../../candidates/inclusion/services/IncludedParticipantsApi";
import type { IncludedParticipantResponse } from "../../../../candidates/inclusion/services/IncludedParticipantsApi";
import { WithdrawalContext } from "../../../withdrawal/context/WithdrawalContext";
import type { SchedulableParticipant } from "../types";

type Load = { key: string; participants: IncludedParticipantResponse[]; error: string | null };

/** Participantes incluídos do estudo, com nome do candidato.
 * Sessão real: GET /included-participants. Sessão demo: candidatos com prévia de inclusão local. */
export function useSchedulableParticipants(studyId: string) {
  const { token, isDemo } = useAuth();
  const { candidates, getInclusionPreview } = useCandidates();
  // Retiradas confirmadas nesta sessão (demo ou API); o contexto é opcional para quem não o monta.
  const localWithdrawals = useContext(WithdrawalContext)?.getWithdrawals(studyId);
  const [reloadCounter, setReloadCounter] = useState(0);
  const [load, setLoad] = useState<Load | null>(null);
  const real = Boolean(token) && !isDemo && Boolean(studyId);
  const key = `${token ?? ""}|${studyId}|${reloadCounter}`;

  useEffect(() => {
    if (!real || !token) return;
    const controller = new AbortController();
    listIncludedParticipants(token, studyId, controller.signal)
      .then((participants) => {
        if (!controller.signal.aborted) setLoad({ key, participants, error: null });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted)
          setLoad({ key, participants: [], error: getErrorMessage(err) });
      });
    return () => controller.abort();
  }, [real, token, studyId, key]);

  const participants = useMemo<SchedulableParticipant[]>(() => {
    const studyCandidates = candidates.filter((c) => c.studyId === studyId);
    if (!real) {
      return studyCandidates.flatMap((candidate) => {
        const preview = getInclusionPreview(candidate.id);
        return preview
          ? [{
              id: candidate.id,
              candidateId: candidate.id,
              name: candidate.name,
              code: candidate.code,
              includedAt: preview.recordedAt,
              withdrawnAt: localWithdrawals?.find((w) => w.includedParticipantId === candidate.id)?.withdrawnAt ?? null,
            }]
          : [];
      });
    }
    if (load?.key !== key) return [];
    return load.participants.map((item) => {
      const candidate = studyCandidates.find((c) => c.id === item.candidateId);
      return {
        id: item.id,
        candidateId: item.candidateId,
        name: candidate?.name ?? `Candidato ${item.candidateId.slice(0, 8)}`,
        code: candidate?.code ?? "",
        includedAt: item.includedAt,
        // O que o servidor devolve vale após o F5; o registro local cobre o instante da retirada.
        withdrawnAt:
          item.withdrawnAt ?? localWithdrawals?.find((w) => w.includedParticipantId === item.id)?.withdrawnAt ?? null,
      };
    });
  }, [real, load, key, candidates, studyId, getInclusionPreview, localWithdrawals]);

  const ready = !real || load?.key === key;
  return {
    participants,
    loading: !ready,
    error: real && load?.key === key ? load.error : null,
    reload: () => setReloadCounter((value) => value + 1),
  };
}
