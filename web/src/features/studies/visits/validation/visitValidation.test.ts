import { describe, expect, it } from "vitest";
import {
  emptyVisitForm,
  toVisitPayload,
  validateVisitForm,
  visitToFormValues,
} from "./VisitValidation";

const valid = {
  name: "Triagem",
  order: "1",
  day: "0",
  windowBeforeDays: "0",
  windowAfterDays: "0",
  description: "",
};

describe("validateVisitForm", () => {
  it("aceita uma visita válida, com ou sem ordem, janelas e descrição", () => {
    expect(validateVisitForm(valid)).toEqual({});
    expect(
      validateVisitForm({ ...valid, order: "", windowBeforeDays: "", windowAfterDays: "", description: "Primeira visita." }),
    ).toEqual({});
  });

  it("exige apenas nome e dia", () => {
    const errors = validateVisitForm({ ...emptyVisitForm });
    expect(errors.name).toBe("Informe o nome da visita.");
    expect(errors.day).toBe("Informe o dia previsto da visita.");
    expect(errors.order).toBeUndefined();
    expect(errors.windowBeforeDays).toBeUndefined();
    expect(errors.description).toBeUndefined();
  });

  it("limita o nome a 100 caracteres, como o backend", () => {
    expect(validateVisitForm({ ...valid, name: "a" }).name).toBeUndefined();
    expect(validateVisitForm({ ...valid, name: "a".repeat(100) }).name).toBeUndefined();
    expect(validateVisitForm({ ...valid, name: "a".repeat(101) }).name).toBeTruthy();
  });

  it("aceita o dia 0 e rejeita dias inválidos", () => {
    expect(validateVisitForm({ ...valid, day: "0" }).day).toBeUndefined();
    expect(validateVisitForm({ ...valid, day: "3650" }).day).toBeUndefined();
    for (const day of ["-1", "1.5", "abc", "3651"]) {
      expect(validateVisitForm({ ...valid, day }).day, day).toBeTruthy();
    }
  });

  it("rejeita ordem inválida e aceita as bordas", () => {
    for (const order of ["0", "-1", "1.5", "abc", "1000"]) {
      expect(validateVisitForm({ ...valid, order }).order, order).toBeTruthy();
    }
    expect(validateVisitForm({ ...valid, order: "1" }).order).toBeUndefined();
    expect(validateVisitForm({ ...valid, order: "999" }).order).toBeUndefined();
  });

  it("valida as janelas de tolerância (>= 0)", () => {
    for (const value of ["-1", "1.5", "abc", "366"]) {
      expect(validateVisitForm({ ...valid, windowBeforeDays: value }).windowBeforeDays, value).toBeTruthy();
      expect(validateVisitForm({ ...valid, windowAfterDays: value }).windowAfterDays, value).toBeTruthy();
    }
    expect(validateVisitForm({ ...valid, windowBeforeDays: "365", windowAfterDays: "0" })).toEqual({});
  });

  it("limita a descrição a 500 caracteres", () => {
    expect(validateVisitForm({ ...valid, description: "a".repeat(500) }).description).toBeUndefined();
    expect(validateVisitForm({ ...valid, description: "a".repeat(501) }).description).toBeTruthy();
  });
});

describe("conversões", () => {
  it("toVisitPayload normaliza espaços, converte números e usa 0 nas janelas vazias", () => {
    expect(
      toVisitPayload({
        name: "  Visita   de  semana 2 ",
        order: "",
        day: " 14 ",
        windowBeforeDays: " ",
        windowAfterDays: "2",
        description: " x ",
      }),
    ).toEqual({
      name: "Visita de semana 2",
      day: 14,
      description: "x",
      windowBeforeDays: 0,
      windowAfterDays: 2,
    });
  });

  it("toVisitPayload envia a ordem quando informada e a omite quando vazia", () => {
    expect(toVisitPayload({ ...valid, order: "3" }).order).toBe(3);
    expect("order" in toVisitPayload({ ...valid, order: "" })).toBe(false);
  });

  it("visitToFormValues preenche os campos como texto", () => {
    expect(
      visitToFormValues({
        id: "1", studyId: "s", name: "Triagem", order: 2, day: 0, description: "",
        windowBeforeDays: 1, windowAfterDays: 2, activities: [],
      }),
    ).toEqual({ name: "Triagem", order: "2", day: "0", windowBeforeDays: "1", windowAfterDays: "2", description: "" });
  });
});