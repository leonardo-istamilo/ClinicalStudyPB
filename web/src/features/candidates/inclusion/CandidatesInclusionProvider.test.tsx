import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandidatesProvider } from "../context/CandidatesProvider";
import {
  useCandidates,
  type CandidatesStore,
} from "../context/CandidatesContext";
import type { StudyCriterion } from "../eligibility/types";

vi.mock("../../auth/context/AuthContext", () => ({
  useAuth: () => ({ user: { id: "coord1", role: "COORDENADOR" } }),
}));

const criteria: StudyCriterion[] = [
  {
    id: "incl",
    studyId: "study1",
    type: "INCLUSAO",
    order: 1,
    description: "Fictício",
  },
  {
    id: "excl",
    studyId: "study1",
    type: "EXCLUSAO",
    order: 1,
    description: "Fictício",
  },
];
const input = {
  name: "Maria",
  code: "CAND-001",
  studyId: "study1",
  studyTitle: "Estudo de teste",
};
function wrapper({ children }: { children: ReactNode }) {
  return <CandidatesProvider>{children}</CandidatesProvider>;
}
function seedReady(result: { readonly current: CandidatesStore }) {
  let id = "";
  act(() => {
    id = result.current.createCandidate(input).id;
  });
  act(() =>
    result.current.recordConsent(id, { confirmed: true, observations: "" }),
  );
  act(() =>
    result.current.saveEvaluation(id, criteria, { incl: "SIM", excl: "NAO" }),
  );
  return id;
}
beforeEach(() =>
  vi.stubGlobal("crypto", {
    randomUUID: () => "11111111-1111-4111-8111-111111111111",
  }),
);

describe("#3638 — armazenamento de prévia somente na memória", () => {
  it("não prepara inclusão sem consentimento e avaliação", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate(input).id;
    });
    expect(() => result.current.prepareInclusionPreview(id, criteria)).toThrow(
      /consentimento/i,
    );
  });
  it("registra prévia, mas NÃO cria participante nem chamada HTTP", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const { result } = renderHook(() => useCandidates(), { wrapper });
    const id = seedReady(result);
    act(() => result.current.prepareInclusionPreview(id, criteria));
    expect(result.current.getInclusionPreview(id)).toMatchObject({
      candidateId: id,
      studyId: "study1",
      recordedById: "coord1",
      kind: "LOCAL_PREVIEW",
    });
    expect(result.current.candidates).toHaveLength(1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("impede prévia duplicada", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    const id = seedReady(result);
    act(() => result.current.prepareInclusionPreview(id, criteria));
    expect(() => result.current.prepareInclusionPreview(id, criteria)).toThrow(
      /Já existe/,
    );
  });
  it("invalida prévia quando avaliação é regravada", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    const id = seedReady(result);
    act(() => result.current.prepareInclusionPreview(id, criteria));
    act(() =>
      result.current.saveEvaluation(id, criteria, { incl: "NAO", excl: "NAO" }),
    );
    expect(result.current.getInclusionPreview(id)).toBeUndefined();
    expect(() => result.current.prepareInclusionPreview(id, criteria)).toThrow(
      /não atendidos/,
    );
  });
  it("invalida prévia quando o candidato troca de estudo", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    const id = seedReady(result);
    act(() => result.current.prepareInclusionPreview(id, criteria));
    act(() =>
      result.current.updateCandidate(id, {
        ...input,
        studyId: "study2",
        studyTitle: "Outro estudo",
      }),
    );
    expect(result.current.getInclusionPreview(id)).toBeUndefined();
  });
  it("não mantém a prévia após reiniciar o Provider", () => {
    const first = renderHook(() => useCandidates(), { wrapper });
    const id = seedReady(first.result);
    act(() => first.result.current.prepareInclusionPreview(id, criteria));
    first.unmount();
    const second = renderHook(() => useCandidates(), { wrapper });
    expect(second.result.current.candidates).toHaveLength(0);
    expect(second.result.current.getInclusionPreview(id)).toBeUndefined();
  });
});
