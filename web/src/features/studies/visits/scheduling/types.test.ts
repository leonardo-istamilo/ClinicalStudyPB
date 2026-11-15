import { describe, expect, it } from "vitest";
import { getAllowedStatusTargets, statusActionLabels } from "./types";

describe("RF13 / #3863 — transições de situação da visita", () => {
  it("visita agendada pode ser realizada, ausente ou cancelada", () => {
    expect(getAllowedStatusTargets("AGENDADA")).toEqual(["REALIZADA", "AUSENTE", "CANCELADA"]);
  });

  it("situações finais não têm ações", () => {
    expect(getAllowedStatusTargets("REALIZADA")).toEqual([]);
    expect(getAllowedStatusTargets("AUSENTE")).toEqual([]);
    expect(getAllowedStatusTargets("CANCELADA")).toEqual([]);
  });

  it("todo destino tem texto de ação", () => {
    for (const target of getAllowedStatusTargets("AGENDADA")) {
      expect(statusActionLabels[target as keyof typeof statusActionLabels]).toBeTruthy();
    }
  });
});
