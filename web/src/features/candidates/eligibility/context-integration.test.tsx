import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandidatesProvider } from "../context/CandidatesProvider";
import { useCandidates } from "../context/CandidatesContext";
import type { StudyCriterion } from "./types";
vi.mock("../../auth/context/AuthContext", () => ({
  useAuth: () => ({ user: { id: "coord-1" } }),
}));
const criteria: StudyCriterion[] = [
  {
    id: "crit1",
    studyId: "s1",
    type: "INCLUSAO",
    description: "Fictício",
    order: 1,
  },
];
function wrapper({ children }: { children: ReactNode }) {
  return <CandidatesProvider>{children}</CandidatesProvider>;
}
beforeEach(() =>
  vi.stubGlobal("crypto", {
    randomUUID: () => "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  }),
);
describe("#3621 — avaliações em memória", () => {
  it("registra somente nesta sessão", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate({
        name: "Maria",
        email: "maria@test.com",
        phone: "",
        studyId: "s1",
        studyTitle: "E1",
      }).id;
    });
    act(() => result.current.saveEvaluation(id, criteria, { crit1: "SIM" }));
    expect(result.current.getEvaluation(id)).toMatchObject({
      candidateId: id,
      studyId: "s1",
      kind: "LOCAL_PREVIEW",
      answers: { crit1: "SIM" },
    });
  });
  it("não salva critérios de estudo diferente", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate({
        name: "Maria",
        email: "maria@test.com",
        phone: "",
        studyId: "s1",
        studyTitle: "E1",
      }).id;
    });
    expect(() =>
      result.current.saveEvaluation(id, [{ ...criteria[0], studyId: "s2" }], {
        crit1: "SIM",
      }),
    ).toThrow(/não pertencem/i);
  });
  it("invalida avaliação quando o candidato muda de estudo", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate({
        name: "Maria",
        email: "maria@test.com",
        phone: "",
        studyId: "s1",
        studyTitle: "E1",
      }).id;
    });
    act(() => result.current.saveEvaluation(id, criteria, { crit1: "SIM" }));
    act(() =>
      result.current.updateCandidate(id, {
        name: "Maria",
        email: "maria@test.com",
        phone: "",
        studyId: "s2",
        studyTitle: "E2",
      }),
    );
    expect(result.current.getEvaluation(id)).toBeUndefined();
  });
});
