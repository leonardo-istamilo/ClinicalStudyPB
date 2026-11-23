import { useCallback, useState, type ReactNode } from "react";
import { useAuth } from "../../../auth/context/AuthContext";
import { postWithdrawal } from "../services/withdrawalApi";
import type { WithdrawalRecord } from "../types";
import { WithdrawalContext } from "./WithdrawalContext";

const NO_WITHDRAWALS: WithdrawalRecord[] = [];

// Sessão autenticada: a retirada é gravada na API (RF16 / #3854) e guarda aqui só o resultado
// confirmado pelo servidor. A situação "oficial" após F5 vem de GET .../included-participants.
// Sessão DEV demonstrativa: fica somente em memória, por estudo.
export function WithdrawalProvider({ children }: { children: ReactNode }) {
  const { user, isDemo } = useAuth();
  // Troca de usuário/modo descarta as retiradas locais.
  return (
    <WithdrawalStore key={`${user?.id ?? "anonymous"}:${isDemo ? "demo" : "real"}`}>
      {children}
    </WithdrawalStore>
  );
}

function WithdrawalStore({ children }: { children: ReactNode }) {
  const { token, isDemo } = useAuth();
  const [byStudy, setByStudy] = useState<Record<string, WithdrawalRecord[]>>({});

  const getWithdrawals = useCallback(
    (studyId: string) => byStudy[studyId] ?? NO_WITHDRAWALS,
    [byStudy],
  );

  const registerWithdrawal = useCallback(
    async (studyId: string, includedParticipantId: string): Promise<WithdrawalRecord> => {
      let record: WithdrawalRecord;
      if (isDemo) {
        if ((byStudy[studyId] ?? []).some((item) => item.includedParticipantId === includedParticipantId)) {
          throw new Error("A retirada deste participante já foi registrada.");
        }
        record = { studyId, includedParticipantId, withdrawnAt: new Date().toISOString() };
      } else {
        if (!token) throw new Error("Sessão ausente.");
        // Erros HTTP (403, 404, 409...) sobem para o diálogo; só marca como retirado após o 201.
        const response = await postWithdrawal(token, studyId, includedParticipantId);
        record = {
          studyId,
          includedParticipantId,
          withdrawnAt: response.withdrawnAt,
          cancelledVisits: response.cancelledVisits,
        };
      }
      setByStudy((all) => ({ ...all, [studyId]: [...(all[studyId] ?? []), record] }));
      return record;
    },
    [isDemo, token, byStudy],
  );

  return (
    <WithdrawalContext.Provider value={{ getWithdrawals, registerWithdrawal }}>
      {children}
    </WithdrawalContext.Provider>
  );
}
