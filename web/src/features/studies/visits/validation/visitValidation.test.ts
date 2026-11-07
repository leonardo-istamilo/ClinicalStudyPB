import { describe, expect, it } from "vitest";
import {
  emptyVisitForm,
  toVisitPayload,
  validateVisitForm,
  visitToFormValues,
} from "./VisitValidation";

const valid = { name: "Triagem", day: "0", description: "" };

describe("validateVisitForm", () => {
  it("aceita uma visita válida, com ou sem descrição", () => {
    expect(validateVisitForm(valid)).toEqual({});
    expect(validateVisitForm({ ...valid, description: "Primeira visita." })).toEqual({});
  });

  it("exige nome e dia", () => {
    const errors = validateVisitForm(emptyVisitForm);
    expect(errors.name).toBe("Informe o nome da visita.");
    expect(errors.day).toBe("Informe o dia previsto da visita.");
    expect(errors.description).toBeUndefined();
  });

  it("limita o nome entre 3 e 100 caracteres", () => {
    expect(validateVisitForm({ ...valid, name: "ab" }).name).toBeTruthy();
    expect(validateVisitForm({ ...valid, name: "a".repeat(101) }).name).toBeTruthy();
    expect(validateVisitForm({ ...valid, name: "abc" }).name).toBeUndefined();
    expect(validateVisitForm({ ...valid, name: "a".repeat(100) }).name).toBeUndefined();
  });

  it("aceita o dia 0 e rejeita dias inválidos", () => {
    expect(validateVisitForm({ ...valid, day: "0" }).day).toBeUndefined();
    expect(validateVisitForm({ ...valid, day: "3650" }).day).toBeUndefined();
    for (const day of ["-1", "1.5", "abc", "3651"]) {
      expect(validateVisitForm({ ...valid, day }).day, day).toBeTruthy();
    }
  });

  it("limita a descrição a 500 caracteres", () => {
    expect(validateVisitForm({ ...valid, description: "a".repeat(500) }).description).toBeUndefined();
    expect(validateVisitForm({ ...valid, description: "a".repeat(501) }).description).toBeTruthy();
  });
});

describe("conversões", () => {
  it("toVisitPayload normaliza espaços e converte o dia", () => {
    expect(toVisitPayload({ name: "  Visita   de  semana 2 ", day: " 14 ", description: " x " })).toEqual({
      name: "Visita de semana 2",
      day: 14,
      description: "x",
    });
  });

  it("visitToFormValues preenche os campos como texto", () => {
    expect(
      visitToFormValues({ id: "1", studyId: "s", name: "Triagem", day: 0, description: "", activities: [] }),
    ).toEqual({ name: "Triagem", day: "0", description: "" });
  });
});