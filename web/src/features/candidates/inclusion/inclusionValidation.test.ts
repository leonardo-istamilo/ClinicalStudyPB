import { describe, expect, it } from "vitest";
import { criteriaSignature } from "../eligibility/eligibilityValidation";
import type { StudyCriterion, LocalEligibilityEvaluation } from "../eligibility/types";
import type { SimulatedConsent } from "../consent/types";
import type { Candidate } from "../types";
import { assessInclusionPreview } from "./inclusionValidation";

const candidate: Candidate = {
  id: "cand1", studyId: "study1", studyTitle: "Estudo de teste",
  name: "Maria", code: "CAND-001", status: "CADASTRADO",
  createdAt: "2026-11-03T12:00:00Z",
};
const criteria: StudyCriterion[] = [
  { id: "incl", studyId: "study1", type: "INCLUSAO", description: "Inclusão fictícia", order: 1 },
  { id: "excl", studyId: "study1", type: "EXCLUSAO", description: "Exclusão fictícia", order: 2 },
];
const consent: SimulatedConsent = {
  candidateId: "cand1", studyId: "study1", kind: "SIMULATED", recordedById: "coord1", recordedAt: "2026-11-03T12:00:00Z", observations: "",
};
const evaluation: LocalEligibilityEvaluation = {
  candidateId: "cand1", studyId: "study1", kind: "LOCAL_PREVIEW", recordedById: "coord1", recordedAt: "2026-11-03T12:00:00Z",
  criteriaSignature: criteriaSignature(criteria), answers: { incl: "SIM", excl: "NAO" },
};

describe("#3638 — pré-checagem demonstrativa, sem inclusão real", () => {
  it("exige consentimento e avaliação local", () => {
    const check = assessInclusionPreview(candidate, undefined, undefined, criteria);
    expect(check.ready).toBe(false);
    expect(check.issues.join(" ")).toMatch(/consentimento/i);
    expect(check.issues.join(" ")).toMatch(/avaliação/i);
  });
  it("aceita somente como PRÉVIA quando as evidências locais estão completas", () => {
    expect(assessInclusionPreview(candidate, consent, evaluation, criteria)).toEqual({ ready: true, issues: [] });
  });
  it("não aceita ausência de critérios", () => {
    expect(assessInclusionPreview(candidate, consent, evaluation, []).ready).toBe(false);
  });
  it("rejeita consentimento de outro estudo", () => {
    const check = assessInclusionPreview(candidate, { ...consent, studyId: "study2" }, evaluation, criteria);
    expect(check.ready).toBe(false);
    expect(check.issues.join(" ")).toMatch(/consentimento/i);
  });
  it("rejeita respostas desatualizadas quando RF05 muda", () => {
    const updated = [{ ...criteria[0], description: "Descrição alterada" }, criteria[1]];
    expect(assessInclusionPreview(candidate, consent, evaluation, updated).issues.join(" ")).toMatch(/alterados/i);
  });
  it("identifica inclusão local não atendida", () => {
    const e = { ...evaluation, answers: { incl: "NAO" as const, excl: "NAO" as const } };
    expect(assessInclusionPreview(candidate, consent, e, criteria).issues.join(" ")).toMatch(/inclusão não atendidos/i);
  });
  it("identifica fator local de exclusão presente", () => {
    const e = { ...evaluation, answers: { incl: "SIM" as const, excl: "SIM" as const } };
    expect(assessInclusionPreview(candidate, consent, e, criteria).issues.join(" ")).toMatch(/exclusão assinalados/i);
  });
  it("não aceita resposta em branco nem critérios repetidos", () => {
    expect(assessInclusionPreview(candidate, consent, { ...evaluation, answers: { incl: "SIM" } }, criteria).ready).toBe(false);
    expect(assessInclusionPreview(candidate, consent, evaluation, [criteria[0], criteria[0]]).ready).toBe(false);
  });
  it("rejeita critérios pertencentes a outro estudo", () => {
    expect(assessInclusionPreview(candidate, consent, evaluation, [{ ...criteria[0], studyId: "study2" }]).ready).toBe(false);
  });
});
