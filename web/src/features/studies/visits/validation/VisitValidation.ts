import type { PlannedVisit, VisitInput } from "../types";

// Valores do formulário ficam como texto (é o que os inputs entregam).
export type VisitFormValues = {
  name: string;
  order: string;
  day: string;
  windowBeforeDays: string; // vazio = 0
  windowAfterDays: string; // vazio = 0
  description: string;
};

export type VisitFormField = keyof VisitFormValues;
export type VisitFormErrors = Partial<Record<VisitFormField, string>>;

// Limites de interface (sem contrato de backend ainda).
export const VISIT_NAME_MAX = 100;
export const VISIT_ORDER_MAX = 999;
export const VISIT_DAY_MAX = 3650;
export const VISIT_DESCRIPTION_MAX = 500;
export const VISIT_WINDOW_MAX = 365;

export const emptyVisitForm: VisitFormValues = {
  name: "",
  order: "",
  day: "",
  windowBeforeDays: "0",
  windowAfterDays: "0",
  description: "",
 };

export function visitToFormValues(visit: PlannedVisit): VisitFormValues {
  return {
    name: visit.name,
    order: String(visit.order),
    day: String(visit.day),
    windowBeforeDays: String(visit.windowBeforeDays),
    windowAfterDays: String(visit.windowAfterDays),
    description: visit.description,
  };
}

export function toVisitPayload(values: VisitFormValues): VisitInput {
  const payload: VisitInput = {
    name: values.name.trim().replace(/\s+/g, " "),
    day: Number(values.day.trim()),
    description: values.description.trim(),
    windowBeforeDays: Number(values.windowBeforeDays.trim() || "0"),
    windowAfterDays: Number(values.windowAfterDays.trim() || "0"),
  };
  const orderText = values.order.trim();
  if (orderText) payload.order = Number(orderText);
  return payload;
}

function checkInteger(text: string, min: number, max: number, label: string): string | undefined {
  if (!/^\d+$/.test(text)) return "Informe um número inteiro, sem sinais ou decimais.";
  const value = Number(text);
  if (value < min) return `${label} deve ser de pelo menos ${min}.`;
  if (value > max) return `${label} deve ser de no máximo ${max}.`;
  return undefined;
}

export function validateVisitForm(values: VisitFormValues): VisitFormErrors {
  const errors: VisitFormErrors = {};
 
  const name = values.name.trim().replace(/\s+/g, " ");
  if (!name) errors.name = "Informe o nome da visita.";
  else if (name.length > VISIT_NAME_MAX)
    errors.name = `O nome deve ter no máximo ${VISIT_NAME_MAX} caracteres.`;
 
  const orderText = values.order.trim();
  if (orderText) {
    const message = checkInteger(orderText, 1, VISIT_ORDER_MAX, "A ordem");
    if (message) errors.order = message;
  }
 
  const dayText = values.day.trim();
  if (!dayText) errors.day = "Informe o dia previsto da visita.";
  else {
    const message = checkInteger(dayText, 0, VISIT_DAY_MAX, "O dia");
    if (message) errors.day = message;
  }
 
  const beforeText = values.windowBeforeDays.trim();
  if (beforeText) {
    const message = checkInteger(beforeText, 0, VISIT_WINDOW_MAX, "A janela");
    if (message) errors.windowBeforeDays = message;
  }
 
  const afterText = values.windowAfterDays.trim();
  if (afterText) {
    const message = checkInteger(afterText, 0, VISIT_WINDOW_MAX, "A janela");
    if (message) errors.windowAfterDays = message;
  }
 
  if (values.description.trim().length > VISIT_DESCRIPTION_MAX)
    errors.description = `A descrição deve ter no máximo ${VISIT_DESCRIPTION_MAX} caracteres.`;
 
  return errors;
}