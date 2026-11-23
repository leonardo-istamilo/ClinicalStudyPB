import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../auth/context/AuthContext";
import { useWithdrawals } from "./WithdrawalContext";
import { WithdrawalProvider } from "./WithdrawalProvider";

function wrapperFor(isDemo: boolean) {
  const auth = {
    user: { id: "u1", name: "Coord", email: "c@c.com", role: "COORDENADOR" as const },
    status: "authenticated" as const,
    token: isDemo ? null : "jwt",
    isAuthenticated: true,
    isDemo,
    isLoading: false,
    login: vi.fn(),
    startDemoSession: vi.fn(),
    clearDemoSession: vi.fn(),
    logout: vi.fn(),
  };
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <AuthContext.Provider value={auth}>
        <WithdrawalProvider>{children}</WithdrawalProvider>
      </AuthContext.Provider>
    );
  };
}

const apiResponse = {
  participantId: "inc-1",
  studyId: "s1",
  withdrawnAt: "2026-11-20T15:00:00Z",
  reason: null,
  registeredById: "u1",
  cancelledVisits: 2,
};

afterEach(() => vi.unstubAllGlobals());

describe("WithdrawalProvider — sessão real (RF16 / #3854)", () => {
  it("registra pela API e guarda a data e as visitas canceladas devolvidas pelo servidor", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(apiResponse), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useWithdrawals(), { wrapper: wrapperFor(false) });
    expect(result.current.getWithdrawals("s1")).toEqual([]);

    let record;
    await act(async () => {
      record = await result.current.registerWithdrawal("s1", "inc-1");
    });

    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/s1/included-participants/inc-1/withdrawal");
    expect(config.method).toBe("POST");
    expect(record).toEqual({
      studyId: "s1",
      includedParticipantId: "inc-1",
      withdrawnAt: "2026-11-20T15:00:00Z",
      cancelledVisits: 2,
    });
    expect(result.current.getWithdrawals("s1")).toEqual([record]);
  });

  it("recusa do servidor (409) lança o erro e não marca ninguém como retirado", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "Já retirado." }), { status: 409 })),
    );
    const { result } = renderHook(() => useWithdrawals(), { wrapper: wrapperFor(false) });
    await expect(result.current.registerWithdrawal("s1", "inc-1")).rejects.toMatchObject({ status: 409 });
    expect(result.current.getWithdrawals("s1")).toEqual([]);
  });

  it("falha de rede também não vira retirada registrada", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const { result } = renderHook(() => useWithdrawals(), { wrapper: wrapperFor(false) });
    await expect(result.current.registerWithdrawal("s1", "inc-1")).rejects.toBeDefined();
    expect(result.current.getWithdrawals("s1")).toEqual([]);
  });
});

describe("WithdrawalProvider — demonstração", () => {
  it("não chama a API, guarda em memória e recusa uma segunda retirada", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useWithdrawals(), { wrapper: wrapperFor(true) });
    await act(async () => {
      await result.current.registerWithdrawal("s1", "inc-1");
    });
    expect(result.current.getWithdrawals("s1")).toHaveLength(1);
    await expect(result.current.registerWithdrawal("s1", "inc-1")).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
