import type { PlannedVisit, VisitInput } from "../types";

// Valores do formulário ficam como texto (é o que os inputs entregam).
export type VisitFormValues = {
  name: string;
  day: string;
  description: string;
};

export type VisitFormField = keyof VisitFormValues;
export type VisitFormErrors = Partial<Record<VisitFormField, string>>;

// Limites de interface (sem contrato de backend ainda).
export const VISIT_NAME_MIN = 3;
export const VISIT_NAME_MAX = 100;
export const VISIT_DAY_MAX = 3650;
export const VISIT_DESCRIPTION_MAX = 500;

export const emptyVisitForm: VisitFormValues = { name: "", day: "", description: "" };

export function visitToFormValues(visit: PlannedVisit): VisitFormValues {
  return { name: visit.name, day: String(visit.day), description: visit.description };
}

export function toVisitPayload(values: VisitFormValues): VisitInput {
  return {
    name: values.name.trim().replace(/\s+/g, " "),
    day: Number(values.day.trim()),
    description: values.description.trim(),
  };
}

export function validateVisitForm(values: VisitFormValues): VisitFormErrors {
  const errors: VisitFormErrors = {};

  const name = values.name.trim().replace(/\s+/g, " ");
  if (!name) errors.name = "Informe o nome da visita.";
  else if (name.length < VISIT_NAME_MIN)
    errors.name = `O nome deve ter pelo menos ${VISIT_NAME_MIN} caracteres.`;
  else if (name.length > VISIT_NAME_MAX)
    errors.name = `O nome deve ter no máximo ${VISIT_NAME_MAX} caracteres.`;

  const dayText = values.day.trim();
  if (!dayText) errors.day = "Informe o dia previsto da visita.";
  else if (!/^\d+$/.test(dayText))
    errors.day = "Informe um número inteiro, sem sinais ou decimais.";
  else if (Number(dayText) > VISIT_DAY_MAX)
    errors.day = `O dia deve ser de no máximo ${VISIT_DAY_MAX}.`;

  if (values.description.trim().length > VISIT_DESCRIPTION_MAX)
    errors.description = `A descrição deve ter no máximo ${VISIT_DESCRIPTION_MAX} caracteres.`;

  return errors;
}