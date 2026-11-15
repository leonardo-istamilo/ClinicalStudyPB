import { createContext, useContext } from "react";
import type { WithdrawalRecord } from "../types";

export type WithdrawalStore = {
  getWithdrawals: (studyId: string) => WithdrawalRecord[];
  /** Registra a retirada; falha se o participante já tiver retirada registrada. */
  registerWithdrawal: (studyId: string, includedParticipantId: string) => Promise<WithdrawalRecord>;
};

export const WithdrawalContext = createContext<WithdrawalStore | null>(null);

export function useWithdrawals(): WithdrawalStore {
  const context = useContext(WithdrawalContext);
  if (!context) throw new Error("useWithdrawals precisa estar dentro de WithdrawalProvider.");
  return context;
}
