// RF16 / Task #3853: registro de retirada de participante pelo coordenador.
// Formato provisório: o backend ainda não tem o conceito de retirada (task #3854).
export type WithdrawalRecord = {
  studyId: string;
  includedParticipantId: string;
  withdrawnAt: string; // ISO 8601 em UTC; o backend registrará a data oficial
};

export function formatWithdrawalDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR");
}
