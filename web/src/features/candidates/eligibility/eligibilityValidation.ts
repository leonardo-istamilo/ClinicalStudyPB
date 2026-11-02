import type { CriterionAnswer, StudyCriterion } from "./types";

export function criteriaSignature(criteria: StudyCriterion[]): string {
  // Se RF05 for alterado, o registro local anterior não deve ser apresentado
  // como avaliação vigente. Não é um hash criptográfico.
  return JSON.stringify(
    [...criteria]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((criterion) => [criterion.id, criterion.studyId, criterion.type,
        criterion.description, criterion.order]),
  );
}

export function validateEligibilityAnswers(
  criteria: StudyCriterion[],
  answers: Record<string, string>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (criteria.length === 0) {
    errors.form = "Este estudo ainda não possui critérios para avaliação.";
    return errors;
  }
  const uniqueIds = new Set<string>();
  for (const criterion of criteria) {
    if (uniqueIds.has(criterion.id)) {
      errors.form = "Foram encontrados critérios repetidos. Atualize a página.";
      return errors;
    }
    uniqueIds.add(criterion.id);
    if (answers[criterion.id] !== "SIM" && answers[criterion.id] !== "NAO") {
      errors[criterion.id] = "Responda este critério antes de registrar a avaliação.";
    }
  }
  return errors;
}

export function normalizeEligibilityAnswers(
  criteria: StudyCriterion[],
  answers: Record<string, string>,
): Record<string, CriterionAnswer> {
  return Object.fromEntries(
    criteria.map((criterion) => [criterion.id, answers[criterion.id] as CriterionAnswer]),
  );
}
