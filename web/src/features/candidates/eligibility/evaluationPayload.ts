import type { StudyCriterion } from "./types";
import type { EvaluationAnswer, EvaluationRequest, EligibilityResult } from "./services/EligibilityApi";

export const evaluationAnswerOptions = ["ATENDE", "NAO_ATENDE", "PENDENTE"] as const;

export function validateRealEvaluation(
  criteria: StudyCriterion[],
  answers: Record<string, string>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!criteria.length) {
    errors.form = "Este estudo não possui critérios para avaliar.";
    return errors;
  }
  const ids = new Set<string>();
  const studyId = criteria[0].studyId;
  for (const criterion of criteria) {
    if (ids.has(criterion.id) || criterion.studyId !== studyId) {
      errors.form = "A lista de critérios está inconsistente. Atualize a página.";
      return errors;
    }
    ids.add(criterion.id);
    if (!evaluationAnswerOptions.includes(answers[criterion.id] as EvaluationAnswer)) {
      errors[criterion.id] = "Responda ou marque como pendente antes de registrar.";
    }
  }
  return errors;
}

export function toEvaluationPayload(
  criteria: StudyCriterion[],
  answers: Record<string, string>,
): EvaluationRequest {
  if (Object.keys(validateRealEvaluation(criteria, answers)).length) {
    throw new Error("Informe uma resposta válida para cada critério.");
  }
  return {
    answers: criteria.map((criterion) => ({
      criterionId: criterion.id,
      answer: answers[criterion.id] as EvaluationAnswer,
    })),
  };
}

export const eligibilityResultLabels: Record<EligibilityResult, string> = {
  ELEGIVEL: "Elegível",
  INELEGIVEL: "Inelegível",
  PENDENTE: "Pendente",
};
export const eligibilityAnswerLabels: Record<EvaluationAnswer, string> = {
  ATENDE: "Atende / presente",
  NAO_ATENDE: "Não atende / ausente",
  PENDENTE: "Pendente",
};
