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
  code: "CAND-001",
  studyId: "estudo-1",
  studyTitle: "Estudo fictício",
};

describe("CandidatesProvider — protótipo RF08", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", {
      randomUUID: () => "12345678-1234-4000-8000-123456789abc",
    });
  });

  it("começa sem candidatos porque não usa API nem dados reais", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    expect(result.current.candidates).toHaveLength(0);
  });

  it("cadastra e consulta candidato provisório vinculado a estudo", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate(candidateInput).id;
    });
    expect(id).toMatch(/^temp-/);
    expect(result.current.candidates).toHaveLength(1);
    expect(result.current.findCandidate(id)?.studyTitle).toBe(
      "Estudo fictício",
    );
  });

  it("edita somente o candidato selecionado", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate(candidateInput).id;
    });
    act(() => {
      result.current.updateCandidate(id, {
        ...candidateInput,
        name: "Maria Atualizada",
      });
    });
    expect(result.current.findCandidate(id)?.name).toBe("Maria Atualizada");
  });

  it("não guarda dados entre montagens separadas do provider", () => {
    const first = renderHook(() => useCandidates(), { wrapper });
    act(() => {
      first.result.current.createCandidate(candidateInput);
    });
    first.unmount();
    const second = renderHook(() => useCandidates(), { wrapper });
    expect(second.result.current.candidates).toHaveLength(0);
    second.unmount();
  });

  it("registra um consentimento simulado por candidato e estudo", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate(candidateInput).id;
    });
    act(() => {
      result.current.recordConsent(id, {
        confirmed: true,
        observations: "  Exemplo acadêmico  ",
      });
    });
    expect(result.current.getConsent(id)).toMatchObject({
      candidateId: id,
      studyId: "estudo-1",
      kind: "SIMULATED",
      observations: "Exemplo acadêmico",
      recordedById: "admin-teste",
    });
    expect(result.current.simulatedConsentCount).toBe(1);
  });

  it("rejeita consentimento repetido ou sem confirmação", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate(candidateInput).id;
    });
    expect(() =>
      result.current.recordConsent(id, { confirmed: false, observations: "" }),
    ).toThrow(/Confira os dados/);
    act(() => {
      result.current.recordConsent(id, { confirmed: true, observations: "" });
    });
    expect(() =>
      result.current.recordConsent(id, { confirmed: true, observations: "" }),
    ).toThrow(/Já existe/);
    expect(result.current.simulatedConsentCount).toBe(1);
  });

  it("não permite consentimento para candidato inexistente", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    expect(() =>
      result.current.recordConsent("inexistente", {
        confirmed: true,
        observations: "",
      }),
    ).toThrow(/não encontrado/);
  });

  it("invalida consentimento quando o candidato muda de estudo", () => {
    const { result } = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = result.current.createCandidate(candidateInput).id;
    });
    act(() => {
      result.current.recordConsent(id, { confirmed: true, observations: "" });
    });
    act(() => {
      result.current.updateCandidate(id, {
        ...candidateInput,
        studyId: "estudo-2",
        studyTitle: "Outro estudo",
      });
    });
    expect(result.current.getConsent(id)).toBeUndefined();
    expect(result.current.simulatedConsentCount).toBe(0);
  });

  it("não persiste consentimentos após desmontar o Provider", () => {
    const first = renderHook(() => useCandidates(), { wrapper });
    let id = "";
    act(() => {
      id = first.result.current.createCandidate(candidateInput).id;
    });
    act(() => {
      first.result.current.recordConsent(id, {
        confirmed: true,
        observations: "",
      });
    });
    first.unmount();
    const second = renderHook(() => useCandidates(), { wrapper });
    expect(second.result.current.simulatedConsentCount).toBe(0);
    second.unmount();
  });
});
