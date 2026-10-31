import { describe, expect, it } from "vitest";
import { getAllowedNextStatuses, studyStatuses } from "./studyTransitions";

describe("RF07: transições conforme backend StudyStatus.java", () => {
  it("usa os quatro estados da API", () => {
    expect(studyStatuses).toEqual(["PLANEJAMENTO", "RECRUTAMENTO", "EXECUCAO", "ENCERRADO"]);
  });

  it.each([
    ["PLANEJAMENTO", ["RECRUTAMENTO"]],
    ["RECRUTAMENTO", ["EXECUCAO"]],
    ["EXECUCAO", ["ENCERRADO"]],
    ["ENCERRADO", []],
  ] as const)("de %s permite somente %j", (from, expected) => {
    expect(getAllowedNextStatuses(from)).toEqual(expected);
  });

  it("não permite saltar, repetir ou retroceder", () => {
    expect(getAllowedNextStatuses("PLANEJAMENTO")).not.toContain("EXECUCAO");
    expect(getAllowedNextStatuses("RECRUTAMENTO")).not.toContain("PLANEJAMENTO");
    expect(getAllowedNextStatuses("EXECUCAO")).not.toContain("EXECUCAO");
  });
});
