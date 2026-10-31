import { describe, expect, it } from "vitest";
import { CONSENT_OBSERVATIONS_MAX, normalizeConsentObservations, validateConsentDraft } from "./consentValidation";

describe("Task #3629 — validação do consentimento simulado", () => {
  it("exige confirmação explícita", () => {
    expect(validateConsentDraft({ confirmed: false, observations: "" }).confirmed).toBeTruthy();
  });

  it("aceita confirmação sem observações", () => {
    expect(validateConsentDraft({ confirmed: true, observations: "" })).toEqual({});
  });

  it("aceita observação exatamente no limite", () => {
    expect(validateConsentDraft({ confirmed: true, observations: "x".repeat(CONSENT_OBSERVATIONS_MAX) })).toEqual({});
  });

  it("rejeita observações longas", () => {
    expect(validateConsentDraft({ confirmed: true, observations: "x".repeat(CONSENT_OBSERVATIONS_MAX + 1) }).observations).toBeTruthy();
  });

  it("remove espaços exteriores de observações, sem alterar o texto interior", () => {
    expect(normalizeConsentObservations("  Exemplo fictício. \n  ")).toBe("Exemplo fictício.");
  });
});
