// RF16 / Task #3853: registro de retirada de participante pelo coordenador.
// Formato alinhado ao WithdrawalResponse do backend (task #3854).
export type WithdrawalRecord = {
  studyId: string;
  includedParticipantId: string;
  withdrawnAt: string; // ISO 8601 em UTC, definida pelo servidor
  /** Visitas ainda agendadas que o servidor cancelou junto com a retirada. */
  cancelledVisits?: number;
};

export function formatWithdrawalDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR");
}
