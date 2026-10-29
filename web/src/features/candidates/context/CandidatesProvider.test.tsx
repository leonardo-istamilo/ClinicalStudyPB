import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandidatesProvider } from "./CandidatesProvider";
import { useCandidates } from "./CandidatesContext";

vi.mock("../../auth/context/AuthContext", () => ({
  useAuth: () => ({ user: { id: "admin-teste" } }),
}));

function wrapper({ children }: { children: ReactNode }) {
  return <CandidatesProvider>{children}</CandidatesProvider>;
}

const candidateInput = {
  name: "Maria Teste",
  email: "maria@exemplo.com",
  phone: "83999990000",
  studyId: "estudo-1",
  studyTitle: "Estudo fictício",
};

describe("CandidatesProvider — protótipo RF08", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", { randomUUID: () => "12345678-1234-4000-8000-123456789abc" });
  });

  it("começa sem candidatos porque não usa API nem dados reais", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    expect(result.current.candidates).toHaveLength(0);
  });

  it("cadastra e consulta candidato provisório vinculado a estudo", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => { id = result.current.createCandidate(candidateInput).id; });
    expect(id).toMatch(/^temp-/);
    expect(result.current.candidates).toHaveLength(1);
    expect(result.current.findCandidate(id)?.studyTitle).toBe("Estudo fictício");
  });

  it("edita somente o candidato selecionado", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => { id = result.current.createCandidate(candidateInput).id; });
    act(() => { result.current.updateCandidate(id, { ...candidateInput, name: "Maria Atualizada" }); });
    expect(result.current.findCandidate(id)?.name).toBe("Maria Atualizada");
  });

  it("não guarda dados entre montagens separadas do provider", () => {
    const first = renderHook(() => useCandidates(), { wrapper });
    act(() => { first.result.current.createCandidate(candidateInput); });
    first.unmount();
    const second = renderHook(() => useCandidates(), { wrapper });
    expect(second.result.current.candidates).toHaveLength(0);
    second.unmount();
  });
});
