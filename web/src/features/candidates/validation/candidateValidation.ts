import type {
  Candidate, CandidateFormErrors, CandidateFormValues,
} from "../types";

export function normalizeCandidateText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function validateCandidateForm(
  values: CandidateFormValues,
  existing: Candidate[],
  availableStudyIds: string[],
  editingId?: string,
): CandidateFormErrors {
  const errors: CandidateFormErrors = {};
  const name = normalizeCandidateText(values.name);
  const email = values.email.trim().toLowerCase();
  const digits = values.phone.replace(/\D/g, "");

  if (name.length < 3 || name.length > 120) {
    errors.name = "Informe um nome entre 3 e 120 caracteres.";
  }
  if (!email || email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Informe um e-mail válido (até 180 caracteres).";
  } else if (existing.some((candidate) =>
    candidate.id !== editingId &&
    candidate.studyId === values.studyId &&
    candidate.email.toLowerCase() === email
  )) {
    errors.email = "Já existe um candidato com este e-mail neste estudo (simulação).";
  }
  if (values.phone.trim() && (digits.length < 10 || digits.length > 11)) {
    errors.phone = "Informe DDD e telefone com 10 ou 11 dígitos, ou deixe em branco.";
  }
  if (!values.studyId || !availableStudyIds.includes(values.studyId)) {
    errors.studyId = "Selecione um estudo válido da lista.";
  }
  return errors;
}
