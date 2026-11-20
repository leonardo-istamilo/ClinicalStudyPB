import type { ResultInput } from "../types";

// Valores do formulário ficam como texto (é o que os inputs entregam).
export type ResultFormValues = {
  scheduledVisitId: string;
  visitActivityId: string;
  resultValue: string;
  notes: string;
};

export type ResultFormField = keyof ResultFormValues;
export type ResultFormErrors = Partial<Record<ResultFormField, string>>;

// Resultado e observações: até 1000 caracteres (VisitEvaluationResultRequest).
export const RESULT_MAX = 1000;
export const NOTES_MAX = 1000;

export function emptyResultForm(scheduledVisitId = ""): ResultFormValues {
  return { scheduledVisitId, visitActivityId: "", resultValue: "", notes: "" };
}

// A visita agendada vai no caminho da rota; o corpo leva só atividade, resultado e observações.
export function toResultPayload(values: ResultFormValues): ResultInput {
  const payload: ResultInput = {
    visitActivityId: values.visitActivityId,
    resultValue: values.resultValue.trim(),
  };
  const notes = values.notes.trim();
  if (notes) payload.notes = notes;
  return payload;
}

export function validateResultForm(values: ResultFormValues): ResultFormErrors {
  const errors: ResultFormErrors = {};

  if (!values.scheduledVisitId) errors.scheduledVisitId = "Selecione a visita realizada.";
  if (!values.visitActivityId) errors.visitActivityId = "Selecione a atividade.";

  const result = values.resultValue.trim();
  if (!result) errors.resultValue = "Informe o resultado.";
  else if (result.length > RESULT_MAX)
    errors.resultValue = `O resultado deve ter no máximo ${RESULT_MAX} caracteres.`;

  if (values.notes.trim().length > NOTES_MAX)
    errors.notes = `As observações devem ter no máximo ${NOTES_MAX} caracteres.`;

  return errors;
}