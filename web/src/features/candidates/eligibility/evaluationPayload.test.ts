import { describe, expect, it } from "vitest";
import { toEvaluationPayload, validateRealEvaluation } from "./evaluationPayload";
import type { StudyCriterion } from "./types";

const criteria: StudyCriterion[] = [
  { id: "a", studyId: "study-1", type: "INCLUSAO", order: 1, description: "Idade fictícia" },
  { id: "b", studyId: "study-1", type: "EXCLUSAO", order: 1, description: "Fator fictício" },
];

describe("#3622 — payload e validação RF09", () => {
  it("não permite avaliação sem critérios", () => {
    expect(validateRealEvaluation([], {})).toHaveProperty("form");
  });
  it("exige resposta para cada critério", () => {
    expect(validateRealEvaluation(criteria, { a: "ATENDE" })).toHaveProperty("b");
  });
  it("recusa valores incorretos, critérios repetidos e estudos misturados", () => {
    expect(validateRealEvaluation(criteria, { a: "SIM", b: "NAO_ATENDE" })).toHaveProperty("a");
    expect(validateRealEvaluation([...criteria, criteria[0]], {})).toHaveProperty("form");
    expect(validateRealEvaluation([criteria[0], { ...criteria[1], studyId: "outro" }], {})).toHaveProperty("form");
  });
  it("aceita PENDENTE como resposta válida", () => {
    expect(validateRealEvaluation(criteria, { a: "PENDENTE", b: "NAO_ATENDE" })).toEqual({});
  });
  it("envia exatamente uma resposta por critério, ignorando campos extras", () => {
    expect(toEvaluationPayload(criteria, { a: "ATENDE", b: "PENDENTE", outro: "ATENDE" })).toEqual({
      answers: [
        { criterionId: "a", answer: "ATENDE" },
        { criterionId: "b", answer: "PENDENTE" },
      ],
    });
  });
  it("não gera payload inválido", () => {
    expect(() => toEvaluationPayload(criteria, { a: "ATENDE" })).toThrow(/resposta válida/i);
  });
});
