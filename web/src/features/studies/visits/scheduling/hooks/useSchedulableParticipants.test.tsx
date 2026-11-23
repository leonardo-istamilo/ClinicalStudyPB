import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { WithdrawalContext } from "../../../withdrawal/context/WithdrawalContext";
import { useSchedulableParticipants } from "./useSchedulableParticipants";

vi.mock("../../../../candidates/context/CandidatesContext", () => ({
  useCandidates: () => ({
    candidates: [
      { id: "c1", studyId: "s1", name: "Maria Fictícia", code: "CAND-001" },
      { id: "c2", studyId: "s1", name: "João Fictício", code: "CAND-002" },
    ],
    getInclusionPreview: () => undefined,
  }),
}));

const auth = {
  user: { id: "u1", name: "Coord", email: "c@c.com", role: "COORDENADOR" as const },
  status: "authenticated" as const,
  token: "jwt",
  isAuthenticated: true,
  isDemo: false,
  isLoading: false,
  login: vi.fn(),
  startDemoSession: vi.fn(),
  clearDemoSession: vi.fn(),
  logout: vi.fn(),
};

const fromApi = [
  { id: "inc-1", studyId: "s1", candidateId: "c1", includedAt: "2026-11-01T12:00:00Z", withdrawnAt: "2026-11-10T12:00:00Z" },
  { id: "inc-2", studyId: "s1", candidateId: "c2", includedAt: "2026-11-02T12:00:00Z", withdrawnAt: null },
];

afterEach(() => vi.unstubAllGlobals());

describe("useSchedulableParticipants — retirada (RF16 / #3854)", () => {
  it("traz a data de retirada devolvida pela API (situação recuperada após F5)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(fromApi), { status: 200 })));
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
    );
    const { result } = renderHook(() => useSchedulableParticipants("s1"), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const byName = Object.fromEntries(result.current.participants.map((p) => [p.name, p]));
    expect(byName["Maria Fictícia"].withdrawnAt).toBe("2026-11-10T12:00:00Z");
    expect(byName["João Fictício"].withdrawnAt).toBeNull();
  });

  it("aplica na hora a retirada confirmada nesta sessão, antes de a lista ser recarregada", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(fromApi), { status: 200 })));
    const store = {
      getWithdrawals: () => [
        { studyId: "s1", includedParticipantId: "inc-2", withdrawnAt: "2026-11-20T15:00:00Z" },
      ],
      registerWithdrawal: vi.fn(),
    };
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AuthContext.Provider value={auth}>
        <WithdrawalContext.Provider value={store}>{children}</WithdrawalContext.Provider>
      </AuthContext.Provider>
    );
    const { result } = renderHook(() => useSchedulableParticipants("s1"), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const joao = result.current.participants.find((p) => p.name === "João Fictício");
    expect(joao?.withdrawnAt).toBe("2026-11-20T15:00:00Z");
  });
});
