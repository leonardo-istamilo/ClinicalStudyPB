import { describe, expect, it } from "vitest";
import {
  criterionToFormValues,
  emptyCriterionForm,
  toCriterionPayload,
  validateCriterionForm,
} from "./CriterionValidation";

const valid = {
  type: "INCLUSAO" as const,
  description: "Tem 18 anos ou mais.",
  order: "1",
};

describe("validateCriterionForm", () => {
  it("aceita um critério válido, com ou sem ordem", () => {
    expect(validateCriterionForm(valid)).toEqual({});
    expect(validateCriterionForm({ ...valid, order: "" })).toEqual({});
  });

  it("exige tipo e descrição", () => {
    const errors = validateCriterionForm({ type: "", description: " ", order: "" });
    expect(errors.type).toBe("Selecione o tipo do critério.");
    expect(errors.description).toBe("Informe a descrição do critério.");
    expect(errors.order).toBeUndefined(); // ordem é opcional
  });

  it("limita a descrição a 1000 caracteres", () => {
    expect(validateCriterionForm({ ...valid, description: "a" }).description).toBeUndefined();    
    expect(validateCriterionForm({ ...valid, description: "a".repeat(1001) }).description).toBeTruthy();
    expect(validateCriterionForm({ ...valid, description: "a".repeat(1000) }).description).toBeUndefined();
  });

  it("rejeita ordem inválida e aceita as bordas", () => {
    for (const order of ["0", "-1", "1.5", "abc", "1000"]) {
      expect(validateCriterionForm({ ...valid, order }).order, order).toBeTruthy();
    }
    expect(validateCriterionForm({ ...valid, order: "1" })).toEqual({});
    expect(validateCriterionForm({ ...valid, order: "999" })).toEqual({});
  });

  it("rejeita tipo desconhecido", () => {
    const tampered = { ...valid, type: "OUTRO" } as unknown as typeof valid;
    expect(validateCriterionForm(tampered).type).toBeTruthy();
  });
});

describe("toCriterionPayload", () => {
  it("normaliza espaços e converte a ordem", () => {
    expect(
      toCriterionPayload({ type: "EXCLUSAO", description: "  Gestante   ou lactante ", order: "2" }),
    ).toEqual({ type: "EXCLUSAO", description: "Gestante ou lactante", order: 2 });
  });

  it("omite a ordem quando o campo está vazio", () => {
    const payload = toCriterionPayload({ ...valid, order: " " });
    expect(payload).toEqual({ type: "INCLUSAO", description: "Tem 18 anos ou mais." });
    expect("order" in payload).toBe(false);
  });
});

describe("conversões do formulário", () => {
  it("emptyCriterionForm começa sem ordem", () => {
    expect(emptyCriterionForm("EXCLUSAO")).toEqual({ type: "EXCLUSAO", description: "", order: "" });
    expect(emptyCriterionForm()).toEqual({ type: "", description: "", order: "" });
  });
 
  it("criterionToFormValues preenche tipo, descrição e ordem", () => {
    expect(
      criterionToFormValues({ id: "1", studyId: "s", type: "INCLUSAO", description: "x", order: 3 }),
    ).toEqual({ type: "INCLUSAO", description: "x", order: "3" });
  });
});