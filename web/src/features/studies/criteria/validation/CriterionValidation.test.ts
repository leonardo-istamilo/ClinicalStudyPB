import { describe, expect, it } from "vitest";
import {
  emptyCriterionForm,
  nextOrder,
  toCriterionPayload,
  validateCriterionForm,
} from "./CriterionValidation";
import type { Criterion } from "../types";

const valid = {
  type: "INCLUSAO" as const,
  description: "Tem 18 anos ou mais.",
  order: "1",
};

describe("validateCriterionForm", () => {
  it("aceita um critério válido", () => {
    expect(validateCriterionForm(valid)).toEqual({});
  });

  it("exige tipo, descrição e ordem", () => {
    const errors = validateCriterionForm({ type: "", description: " ", order: "" });
    expect(errors.type).toBe("Selecione o tipo do critério.");
    expect(errors.description).toBe("Informe a descrição do critério.");
    expect(errors.order).toBe("Informe a ordem de exibição.");
  });

  it("limita a descrição entre 5 e 500 caracteres", () => {
    expect(validateCriterionForm({ ...valid, description: "abcd" }).description).toBeTruthy();
    expect(validateCriterionForm({ ...valid, description: "a".repeat(501) }).description).toBeTruthy();
    expect(validateCriterionForm({ ...valid, description: "a".repeat(5) }).description).toBeUndefined();
    expect(validateCriterionForm({ ...valid, description: "a".repeat(500) }).description).toBeUndefined();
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
});

describe("nextOrder", () => {
  const criteria: Criterion[] = [
    { id: "a", studyId: "s", type: "INCLUSAO", description: "x", order: 1 },
    { id: "b", studyId: "s", type: "INCLUSAO", description: "y", order: 3 },
    { id: "c", studyId: "s", type: "EXCLUSAO", description: "z", order: 1 },
  ];
  it("calcula a próxima ordem por grupo", () => {
    expect(nextOrder(criteria, "INCLUSAO")).toBe(4);
    expect(nextOrder(criteria, "EXCLUSAO")).toBe(2);
    expect(nextOrder([], "INCLUSAO")).toBe(1);
  });
  it("emptyCriterionForm usa o tipo e a ordem informados", () => {
    expect(emptyCriterionForm("EXCLUSAO", 2)).toEqual({ type: "EXCLUSAO", description: "", order: "2" });
  });
});