import type { Criterion, CriterionInput, CriterionType } from "../types";

// Valores do formulário ficam como texto (é o que os inputs entregam).
export type CriterionFormValues = {
  type: CriterionType | "";
  description: string;
  order: string;
};

export type CriterionFormField = keyof CriterionFormValues;
export type CriterionFormErrors = Partial<Record<CriterionFormField, string>>;

// Limites de interface. Alinhar com o CriterionRequest do backend na task de integração.
export const DESCRIPTION_MIN = 5;
export const DESCRIPTION_MAX = 500;
export const ORDER_MAX = 999;

const validTypes: readonly CriterionType[] = ["INCLUSAO", "EXCLUSAO"];

export function emptyCriterionForm(
  type: CriterionType | "" = "",
  order = 1,
): CriterionFormValues {
  return { type, description: "", order: String(order) };
}

export function criterionToFormValues(criterion: Criterion): CriterionFormValues {
  return {
    type: criterion.type,
    description: criterion.description,
    order: String(criterion.order),
  };
}

// Próxima ordem livre dentro do grupo (maior ordem existente + 1).
export function nextOrder(criteria: readonly Criterion[], type: CriterionType): number {
  return (
    criteria
      .filter((criterion) => criterion.type === type)
      .reduce((max, criterion) => Math.max(max, criterion.order), 0) + 1
  );
}

export function toCriterionPayload(values: CriterionFormValues): CriterionInput {
  if (values.type === "") throw new Error("Tipo do critério não informado.");
  return {
    type: values.type,
    description: values.description.trim().replace(/\s+/g, " "),
    order: Number(values.order),
  };
}

export function validateCriterionForm(values: CriterionFormValues): CriterionFormErrors {
  const errors: CriterionFormErrors = {};

  if (!values.type || !validTypes.includes(values.type)) {
    errors.type = "Selecione o tipo do critério.";
  }

  const description = values.description.trim().replace(/\s+/g, " ");
  if (!description) errors.description = "Informe a descrição do critério.";
  else if (description.length < DESCRIPTION_MIN)
    errors.description = `A descrição deve ter pelo menos ${DESCRIPTION_MIN} caracteres.`;
  else if (description.length > DESCRIPTION_MAX)
    errors.description = `A descrição deve ter no máximo ${DESCRIPTION_MAX} caracteres.`;

  const orderText = values.order.trim();
  if (!orderText) errors.order = "Informe a ordem de exibição.";
  else if (!/^\d+$/.test(orderText))
    errors.order = "Informe um número inteiro, sem sinais ou decimais.";
  else {
    const order = Number(orderText);
    if (order < 1) errors.order = "A ordem deve ser de pelo menos 1.";
    else if (order > ORDER_MAX) errors.order = `A ordem deve ser de no máximo ${ORDER_MAX}.`;
  }

  return errors;
}