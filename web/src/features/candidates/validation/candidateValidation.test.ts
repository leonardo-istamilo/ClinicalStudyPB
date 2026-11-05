import { describe, expect, it } from "vitest";
import { validateCandidateForm } from "./candidateValidation";
import type { Candidate, CandidateFormValues } from "../types";

const values: CandidateFormValues = { code: "CAND-001", name: "Maria Fictícia", studyId: "s1" };
const existing: Candidate[] = [{ ...values, id: "c1", studyTitle: "Estudo A", status: "CADASTRADO", createdAt: "2026-11-05T10:00:00Z" }];

describe("RF08 — contrato CandidateRequest", () => {
  it("aceita dados fictícios válidos", () => {
    expect(validateCandidateForm(values, [], ["s1"])).toEqual({});
  });
  it("exige identificador com 3–30 caracteres permitidos", () => {
    for (const code of ["a", "abc espaço", "@abc", "x".repeat(31)]) {
      expect(validateCandidateForm({ ...values, code }, [], ["s1"]).code).toBeTruthy();
    }
  });
  it("não aceita nome vazio nem acima de 150 caracteres", () => {
    expect(validateCandidateForm({ ...values, name: "   " }, [], ["s1"]).name).toBeTruthy();
    expect(validateCandidateForm({ ...values, name: "x".repeat(151) }, [], ["s1"]).name).toBeTruthy();
  });
  it("exige estudo existente", () => {
    expect(validateCandidateForm({ ...values, studyId: "outro" }, [], ["s1"]).studyId).toBeTruthy();
  });
  it("impede código repetido no mesmo estudo ignorando caixa", () => {
    expect(validateCandidateForm({ ...values, code: "cand-001" }, existing, ["s1"]).code).toBeTruthy();
  });
  it("permite o mesmo código em estudos diferentes", () => {
    expect(validateCandidateForm({ ...values, studyId: "s2" }, existing, ["s2"]).code).toBeUndefined();
  });
  it("edição demonstrativa não se detecta como duplicidade", () => {
    expect(validateCandidateForm(values, existing, ["s1"], "c1").code).toBeUndefined();
  });
});
