import { describe, expect, it } from "vitest";
import {
  activityToFormValues,
  emptyActivityForm,
  toActivityPayload,
  validateActivityForm,
} from "./activityValidation";

const valid = { name: "Aferição de sinais vitais", order: "1", description: "" };

describe("validateActivityForm", () => {
  it("aceita uma atividade válida, com ou sem ordem e descrição", () => {
    expect(validateActivityForm(valid)).toEqual({});
    expect(validateActivityForm({ ...valid, order: "" })).toEqual({});
  });

  it("exige apenas o nome", () => {
    const errors = validateActivityForm(emptyActivityForm);
    expect(errors.name).toBe("Informe o nome da atividade.");
    expect(errors.order).toBeUndefined();
    expect(errors.description).toBeUndefined();
  });

  it("limita o nome a 150 caracteres, como o backend", () => {
    expect(validateActivityForm({ ...valid, name: "a" }).name).toBeUndefined();
    expect(validateActivityForm({ ...valid, name: "a".repeat(150) }).name).toBeUndefined();
    expect(validateActivityForm({ ...valid, name: "a".repeat(151) }).name).toBeTruthy();
  });

  it("rejeita ordem inválida e aceita as bordas", () => {
    for (const order of ["0", "-1", "1.5", "abc", "1000"]) {
      expect(validateActivityForm({ ...valid, order }).order, order).toBeTruthy();
    }
    expect(validateActivityForm({ ...valid, order: "1" }).order).toBeUndefined();
    expect(validateActivityForm({ ...valid, order: "999" }).order).toBeUndefined();
  });

  it("limita a descrição a 500 caracteres", () => {
    expect(validateActivityForm({ ...valid, description: "a".repeat(501) }).description).toBeTruthy();
    expect(validateActivityForm({ ...valid, description: "a".repeat(500) }).description).toBeUndefined();
  });
});

describe("conversões", () => {
  it("toActivityPayload omite a ordem quando vazia", () => {
    const payload = toActivityPayload({ name: " Coleta  de sangue ", order: " ", description: "" });
    expect(payload).toEqual({ name: "Coleta de sangue", description: "" });
    expect("order" in payload).toBe(false);
  });

  it("toActivityPayload converte a ordem quando informada", () => {
    expect(toActivityPayload({ name: "Coleta", order: "2", description: " x " })).toEqual({
      name: "Coleta",
      description: "x",
      order: 2,
    });
  });

  it("activityToFormValues preenche os campos como texto", () => {
    expect(
      activityToFormValues({ id: "a", visitId: "v", name: "Coleta", description: "", order: 3 }),
    ).toEqual({ name: "Coleta", order: "3", description: "" });
  });
});