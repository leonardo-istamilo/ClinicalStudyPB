import { describe, expect, it } from "vitest";
import { getDemoNextStatuses, getPossibleStatusTargets, studyStatuses } from "./studyTransitions";

describe("RF07: regras de interface da Task #3606", () => {
  it("contém os quatro estados oficiais do enum StudyStatus", () => {
    expect(studyStatuses).toEqual(["PLANEJAMENTO", "RECRUTAMENTO", "EXECUCAO", "ENCERRADO"]);
  });
  it("permite avançar um estado por vez somente na simulação", () => {
    expect(getDemoNextStatuses("PLANEJAMENTO")).toEqual(["RECRUTAMENTO"]);
    expect(getDemoNextStatuses("RECRUTAMENTO")).toEqual(["EXECUCAO"]);
    expect(getDemoNextStatuses("EXECUCAO")).toEqual(["ENCERRADO"]);
    expect(getDemoNextStatuses("ENCERRADO")).toEqual([]);
  });
  it("não trata a matriz provisória como regra de backend", () => {
    expect(getPossibleStatusTargets("RECRUTAMENTO")).toEqual(["PLANEJAMENTO", "EXECUCAO", "ENCERRADO"]);
    expect(getPossibleStatusTargets("RECRUTAMENTO")).not.toContain("RECRUTAMENTO");
  });
});
