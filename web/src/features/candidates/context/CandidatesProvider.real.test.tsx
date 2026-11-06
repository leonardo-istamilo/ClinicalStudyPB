import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CandidatesProvider } from "./CandidatesProvider";
import { useCandidates } from "./CandidatesContext";

const auth = vi.hoisted(() => ({ role: "COORDENADOR" }));
const studies = vi.hoisted(() => [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Estudo Real",
    objective: "Teste",
    startDate: "2026-11-01",
    endDate: "2026-11-30",
    participantLimit: 10,
    status: "PLANEJAMENTO",
    responsible: { id: "", name: "" },
  },
]);
vi.mock("../../auth/context/AuthContext", () => ({
  useAuth: () => ({
    token: "token-de-teste",
    isDemo: false,
    user: { id: "coord", role: auth.role },
  }),
}));
vi.mock("../hooks/useCandidateStudyOptions", () => ({
  useCandidateStudyOptions: () => ({
    studies,
    loading: false,
    error: null,
    truncated: false,
  }),
}));
const saved = {
  id: "22222222-2222-4222-8222-222222222222",
  studyId: studies[0].id,
  code: "CAND-001",
  name: "Maria Fictícia",
  status: "CADASTRADO",
  createdAt: "2026-11-05T11:00:00Z",
};
function wrapper({ children }: { children: ReactNode }) {
  return <CandidatesProvider>{children}</CandidatesProvider>;
}
afterEach(() => vi.unstubAllGlobals());

describe("Task #3614 — provider em sessão autenticada", () => {
  it("carrega registros da API e mantém o ID persistido", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify([saved]), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useCandidates(), { wrapper });
    await waitFor(() => expect(result.current.candidates).toHaveLength(1));
    expect(result.current.candidates[0]).toMatchObject({
      id: saved.id,
      code: "CAND-001",
      studyTitle: "Estudo Real",
    });
    expect(fetchMock.mock.calls[0][0]).toContain(
      `/api/studies/${saved.studyId}/candidates`,
    );
  });
  it("POST insere resposta real na lista sem nova consulta GET", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(saved), { status: 201 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useCandidates(), { wrapper });
    await waitFor(() => expect(result.current.loadingCandidates).toBe(false));
    await act(async () => {
      await result.current.registerCandidate({
        code: "cand-001",
        name: "Maria Fictícia",
        studyId: saved.studyId,
        studyTitle: "Estudo Real",
      });
    });
    expect(result.current.candidates).toHaveLength(1);
    expect(result.current.candidates[0].id).toBe(saved.id);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][1].method).toBe("POST");
  });
  it("não anuncia cadastro bem-sucedido se POST falhou em 409", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify([]), { status: 200 }),
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ message: "Duplicado" }), {
            status: 409,
          }),
        ),
    );
    const { result } = renderHook(() => useCandidates(), { wrapper });
    await waitFor(() => expect(result.current.loadingCandidates).toBe(false));
    await act(async () => {
      await expect(
        result.current.registerCandidate({
          code: "CAND-001",
          name: "Maria",
          studyId: saved.studyId,
          studyTitle: "Estudo Real",
        }),
      ).rejects.toMatchObject({ status: 409 });
    });
    expect(result.current.candidates).toHaveLength(0);
  });
  it("bloqueia edição simulada no modo real", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify([saved]), { status: 200 }),
        ),
    );
    const { result } = renderHook(() => useCandidates(), { wrapper });
    await waitFor(() => expect(result.current.candidates).toHaveLength(1));
    expect(() =>
      result.current.updateCandidate(saved.id, {
        code: "CAND-001",
        name: "Outro",
        studyId: saved.studyId,
        studyTitle: "Estudo Real",
      }),
    ).toThrow(/Edição indisponível/i);
  });
});
