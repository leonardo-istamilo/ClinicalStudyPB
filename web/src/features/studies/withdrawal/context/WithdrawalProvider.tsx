import { useCallback, useState, type ReactNode } from "react";
import { useAuth } from "../../../auth/context/AuthContext";
import type { WithdrawalRecord } from "../types";
import { WithdrawalContext } from "./WithdrawalContext";

const NO_WITHDRAWALS: WithdrawalRecord[] = [];

// Task #3853: as retiradas ficam SOMENTE em memória, por estudo.
// A API de retirada ainda não existe; a task #3854 troca este armazenamento por chamadas HTTP,
// mantendo a interface do contexto (getWithdrawals/registerWithdrawal).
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
  const [byStudy, setByStudy] = useState<Record<string, WithdrawalRecord[]>>({});

  const getWithdrawals = useCallback(
    (studyId: string) => byStudy[studyId] ?? NO_WITHDRAWALS,
    [byStudy],
  );

  const registerWithdrawal = useCallback(
    async (studyId: string, includedParticipantId: string): Promise<WithdrawalRecord> => {
      if ((byStudy[studyId] ?? []).some((item) => item.includedParticipantId === includedParticipantId)) {
        throw new Error("A retirada deste participante já foi registrada.");
      }
      const record: WithdrawalRecord = {
        studyId,
        includedParticipantId,
        withdrawnAt: new Date().toISOString(),
      };
      setByStudy((all) => ({ ...all, [studyId]: [...(all[studyId] ?? []), record] }));
      return record;
    },
    [byStudy],
  );

  return (
    <WithdrawalContext.Provider value={{ getWithdrawals, registerWithdrawal }}>
      {children}
    </WithdrawalContext.Provider>
  );
}
