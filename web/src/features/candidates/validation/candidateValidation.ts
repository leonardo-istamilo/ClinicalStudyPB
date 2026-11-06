import type {
  Candidate, CandidateFormErrors, CandidateFormValues,
} from "../types";

export function normalizeCandidateText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/** Regras locais espelhando CandidateRequest.java; o backend continua soberano. */
export function validateCandidateForm(
  values: CandidateFormValues,
  existing: Candidate[],
  availableStudyIds: string[],
  editingId?: string,
): CandidateFormErrors {
  const errors: CandidateFormErrors = {};
  const name = normalizeCandidateText(values.name);
  const code = values.code.trim().toUpperCase();

  if (!name || name.length > 150) {
    errors.name = "Informe um nome fictício de até 150 caracteres.";
  }
  if (!/^[A-Z0-9._-]{3,30}$/.test(code)) {
    errors.code = "Use 3 a 30 caracteres: letras, números, ponto, hífen ou sublinhado.";
  } else if (existing.some((candidate) =>
    candidate.id !== editingId &&
    candidate.studyId === values.studyId &&
    candidate.code.toUpperCase() === code
  )) {
    errors.code = "Já existe um candidato com este identificador neste estudo.";
  }
  if (!values.studyId || !availableStudyIds.includes(values.studyId)) {
    errors.studyId = "Selecione um estudo válido da lista.";
  }
  return errors;
}
