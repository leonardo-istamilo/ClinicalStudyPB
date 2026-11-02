import { describe, expect, it } from "vitest";
import { criteriaSignature, normalizeEligibilityAnswers, validateEligibilityAnswers } from "./eligibilityValidation";
import type { StudyCriterion } from "./types";

const criteria: StudyCriterion[] = [
  { id: "incl", studyId: "s1", type: "INCLUSAO", description: "Idade fictícia", order: 1 },
  { id: "excl", studyId: "s1", type: "EXCLUSAO", description: "Fator fictício", order: 1 },
];

describe("#3621 — validação da avaliação local", () => {
  it("impede salvar sem critérios", () => {
    expect(validateEligibilityAnswers([], {})).toHaveProperty("form");
  });
  it("exige resposta para todos os critérios", () => {
    expect(validateEligibilityAnswers(criteria, { incl: "SIM" })).toHaveProperty("excl");
  });
  it("rejeita valores não previstos", () => {
    expect(validateEligibilityAnswers(criteria, { incl: "MAYBE", excl: "NAO" })).toHaveProperty("incl");
  });
  it("aceita respostas completas de inclusão e exclusão", () => {
    expect(validateEligibilityAnswers(criteria, { incl: "SIM", excl: "NAO" })).toEqual({});
  });
  it("detecta IDs repetidos e impede formulário ambíguo", () => {
    expect(validateEligibilityAnswers([...criteria, criteria[0]], { incl: "SIM", excl: "NAO" })).toHaveProperty("form");
  });
  it("a assinatura ignora ordem da resposta e considera mudanças de critério", () => {
    expect(criteriaSignature(criteria)).toBe(criteriaSignature([...criteria].reverse()));
    expect(criteriaSignature(criteria)).not.toBe(criteriaSignature([{ ...criteria[0], description: "Mudou" }, criteria[1]]));
  });
  it("normaliza payload local sem respostas extras", () => {
    expect(normalizeEligibilityAnswers(criteria, { incl: "SIM", excl: "NAO", bogus: "SIM" })).toEqual({incl:"SIM",excl:"NAO"});
  });
});
