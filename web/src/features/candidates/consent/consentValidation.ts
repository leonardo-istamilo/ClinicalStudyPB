// RF10 / Task #3629: validacao local de um registro explicitamente SIMULADO.
// O contrato HTTP e as regras definitivas pertencem a Task #3630.
export type ConsentDraft = {
  confirmed: boolean;
  observations: string;
};

export type ConsentErrors = Partial<Record<keyof ConsentDraft, string>>;

export const CONSENT_OBSERVATIONS_MAX = 500;

export function validateConsentDraft(draft: ConsentDraft): ConsentErrors {
  const errors: ConsentErrors = {};
  if (!draft.confirmed) {
    errors.confirmed = "Confirme que o consentimento é apenas uma simulação antes de registrar.";
  }
  if (draft.observations.trim().length > CONSENT_OBSERVATIONS_MAX) {
    errors.observations = `As observações devem conter no máximo ${CONSENT_OBSERVATIONS_MAX} caracteres.`;
  }
  return errors;
}

export function normalizeConsentObservations(value: string): string {
  return value.trim();
}
