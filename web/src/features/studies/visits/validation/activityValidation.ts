import type { ActivityInput, VisitActivity } from "../types";

export type ActivityFormValues = {
  name: string;
  order: string; // vazio = fim da lista da visita (na edição, mantém a ordem atual)
  description: string;
};

export type ActivityFormField = keyof ActivityFormValues;
export type ActivityFormErrors = Partial<Record<ActivityFormField, string>>;

// Limites de interface (sem contrato de backend ainda).
export const ACTIVITY_NAME_MIN = 3;
export const ACTIVITY_NAME_MAX = 100;
export const ACTIVITY_ORDER_MAX = 999;
export const ACTIVITY_DESCRIPTION_MAX = 500;

export const emptyActivityForm: ActivityFormValues = { name: "", order: "", description: "" };

export function activityToFormValues(activity: VisitActivity): ActivityFormValues {
  return {
    name: activity.name,
    order: String(activity.order),
    description: activity.description,
  };
}

export function toActivityPayload(values: ActivityFormValues): ActivityInput {
  const payload: ActivityInput = {
    name: values.name.trim().replace(/\s+/g, " "),
    description: values.description.trim(),
  };
  const orderText = values.order.trim();
  if (orderText) payload.order = Number(orderText);
  return payload;
}

export function validateActivityForm(values: ActivityFormValues): ActivityFormErrors {
  const errors: ActivityFormErrors = {};

  const name = values.name.trim().replace(/\s+/g, " ");
  if (!name) errors.name = "Informe o nome da atividade.";
  else if (name.length < ACTIVITY_NAME_MIN)
    errors.name = `O nome deve ter pelo menos ${ACTIVITY_NAME_MIN} caracteres.`;
  else if (name.length > ACTIVITY_NAME_MAX)
    errors.name = `O nome deve ter no máximo ${ACTIVITY_NAME_MAX} caracteres.`;

  const orderText = values.order.trim();
  if (orderText) {
    if (!/^\d+$/.test(orderText))
      errors.order = "Informe um número inteiro, sem sinais ou decimais.";
    else {
      const order = Number(orderText);
      if (order < 1) errors.order = "A ordem deve ser de pelo menos 1.";
      else if (order > ACTIVITY_ORDER_MAX)
        errors.order = `A ordem deve ser de no máximo ${ACTIVITY_ORDER_MAX}.`;
    }
  }

  if (values.description.trim().length > ACTIVITY_DESCRIPTION_MAX)
    errors.description = `A descrição deve ter no máximo ${ACTIVITY_DESCRIPTION_MAX} caracteres.`;

  return errors;
}