import type { Candidate } from "../types";
import type { SimulatedConsent } from "../consent/types";
import type { LocalEligibilityEvaluation, StudyCriterion } from "../eligibility/types";
import { criteriaSignature, validateEligibilityAnswers } from "../eligibility/eligibilityValidation";

// Pré-checagem de interface para orientar os testes da #3638.
// NÃO é uma regra de elegibilidade oficial, nem verifica limite/vagas,
// duplicidade real, status do estudo ou inclusão transacional (backend RF11).
export function assessInclusionPreview(
  candidate: Candidate,
  consent: SimulatedConsent | undefined,
  evaluation: LocalEligibilityEvaluation | undefined,
  criteria: StudyCriterion[],
): { ready: boolean; issues: string[] } {
  const issues: string[] = [];

  if (!consent || consent.candidateId !== candidate.id || consent.studyId !== candidate.studyId || consent.kind !== "SIMULATED") {
    issues.push("Registre o consentimento simulado deste candidato para o estudo atual.");
  }
  if (!criteria.length) {
    issues.push("O estudo precisa ter critérios de inclusão/exclusão para esta pré-checagem.");
  } else if (criteria.some((criterion) => criterion.studyId !== candidate.studyId)) {
    issues.push("Os critérios consultados não pertencem ao estudo atual do candidato.");
  }

  if (!evaluation || evaluation.candidateId !== candidate.id || evaluation.studyId !== candidate.studyId || evaluation.kind !== "LOCAL_PREVIEW") {
    issues.push("Registre uma avaliação local dos critérios para este candidato.");
  } else if (criteria.length && criteria.every((criterion) => criterion.studyId === candidate.studyId)) {
    if (evaluation.criteriaSignature !== criteriaSignature(criteria)) {
      issues.push("Os critérios foram alterados desde a avaliação. Refaça a avaliação local.");
    } else {
      const answerErrors = validateEligibilityAnswers(criteria, evaluation.answers);
      if (Object.keys(answerErrors).length > 0) {
        issues.push("A avaliação local possui critérios sem respostas válidas.");
      } else {
        if (criteria.some((c) => c.type === "INCLUSAO" && evaluation.answers[c.id] !== "SIM")) {
          issues.push("Há critérios de inclusão não atendidos na pré-checagem local.");
        }
        if (criteria.some((c) => c.type === "EXCLUSAO" && evaluation.answers[c.id] !== "NAO")) {
          issues.push("Há critérios de exclusão assinalados na pré-checagem local.");
        }
      }
    }
  }

  return { ready: issues.length === 0, issues };
}
