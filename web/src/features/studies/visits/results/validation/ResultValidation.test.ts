import { describe, expect, it } from "vitest";
import { emptyResultForm, toResultPayload, validateResultForm } from "./ResultValidation";

const valid = {
  scheduledVisitId: "sv-1",
  visitActivityId: "act-1",
  resultValue: "Pressão arterial fictícia: 120/80",
  notes: "",
};

describe("validateResultForm", () => {
  it("aceita um resultado válido, com ou sem observações", () => {
    expect(validateResultForm(valid)).toEqual({});
    expect(validateResultForm({ ...valid, notes: "Participante tranquilo." })).toEqual({});
  });

  it("exige visita, atividade e resultado", () => {
    const errors = validateResultForm(emptyResultForm());
    expect(errors.scheduledVisitId).toBe("Selecione a visita realizada.");
    expect(errors.visitActivityId).toBe("Selecione a atividade.");
    expect(errors.resultValue).toBe("Informe o resultado.");
    expect(errors.notes).toBeUndefined();
  });

  it("não aceita resultado só com espaços", () => {
    expect(validateResultForm({ ...valid, resultValue: "   " }).resultValue).toBe("Informe o resultado.");
  });

  it("limita resultado e observações a 1000 caracteres, como o backend", () => {
    expect(validateResultForm({ ...valid, resultValue: "a".repeat(1000) }).resultValue).toBeUndefined();
    expect(validateResultForm({ ...valid, resultValue: "a".repeat(1001) }).resultValue).toBeTruthy();
    expect(validateResultForm({ ...valid, notes: "a".repeat(1000) }).notes).toBeUndefined();
    expect(validateResultForm({ ...valid, notes: "a".repeat(1001) }).notes).toBeTruthy();
  });
});

describe("toResultPayload", () => {
  it("envia atividade e resultado sem espaços nas pontas e omite observações em branco", () => {
    const payload = toResultPayload({ ...valid, resultValue: "  120/80  ", notes: "  " });
    expect(payload).toEqual({ visitActivityId: "act-1", resultValue: "120/80" });
    expect("notes" in payload).toBe(false);
  });

  it("envia as observações quando informadas e não leva o id do agendamento no corpo", () => {
    const payload = toResultPayload({ ...valid, notes: " ok " });
    expect(payload).toEqual({ visitActivityId: "act-1", resultValue: valid.resultValue, notes: "ok" });
    expect("scheduledVisitId" in payload).toBe(false);
  });
});

describe("emptyResultForm", () => {
  it("permite pré-selecionar a visita", () => {
    expect(emptyResultForm("sv-9")).toEqual({
      scheduledVisitId: "sv-9",
      visitActivityId: "",
      resultValue: "",
      notes: "",
    });
  });
});