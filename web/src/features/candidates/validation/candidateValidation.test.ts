import { describe, expect, it } from "vitest";
import { validateCandidateForm } from "./candidateValidation";
import type { Candidate, CandidateFormValues } from "../types";

const values: CandidateFormValues = {
  name: "Maria de Teste",
  email: "maria@exemplo.com",
  phone: "(83) 99999-0000",
  studyId: "estudo-1",
};
const existing: Candidate[] = [{
  id: "temp-1", ...values, phone: "83999990000", studyTitle: "Estudo fictício", createdAt: "2026-10-28T10:00:00Z",
}];

describe("Validação de candidatos da Task #3613", () => {
  it("aceita dados fictícios válidos e estudo existente", () => {
    expect(validateCandidateForm(values, [], ["estudo-1"])).toEqual({});
  });
  it("exige nome e e-mail válidos", () => {
    const errors = validateCandidateForm({ ...values, name: "A", email: "email-invalido" }, [], ["estudo-1"]);
    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
  });
  it("exige selecionar um estudo da lista", () => {
    expect(validateCandidateForm({ ...values, studyId: "inexistente" }, [], ["estudo-1"]).studyId).toBeTruthy();
  });
  it("impede e-mails duplicados dentro do mesmo estudo", () => {
    expect(validateCandidateForm(values, existing, ["estudo-1"]).email).toBeTruthy();
  });
  it("permite o mesmo e-mail em estudos diferentes", () => {
    expect(validateCandidateForm({ ...values, studyId: "estudo-2" }, existing, ["estudo-2"]).email).toBeUndefined();
  });
  it("permite editar o próprio registro sem detectar duplicidade", () => {
    expect(validateCandidateForm(values, existing, ["estudo-1"], "temp-1").email).toBeUndefined();
  });
  it("telefone é opcional, mas precisa ter DDD se preenchido", () => {
    expect(validateCandidateForm({ ...values, phone: "" }, [], ["estudo-1"]).phone).toBeUndefined();
    expect(validateCandidateForm({ ...values, phone: "123" }, [], ["estudo-1"]).phone).toBeTruthy();
  });
});
