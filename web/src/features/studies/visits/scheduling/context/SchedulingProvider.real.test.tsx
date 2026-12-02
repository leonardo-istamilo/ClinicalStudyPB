import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import type { ScheduledVisit } from "../types";
import { useScheduling } from "./SchedulingContext";
import { SchedulingProvider } from "./SchedulingProvider";

const existing: ScheduledVisit = {
  id: "sv-1",
  studyId: "s1",
  includedParticipantId: "inc-1",
  plannedVisitId: "v1",
  plannedVisitName: "Triagem",
  scheduledAt: "2099-01-10T12:30:00Z",
  status: "AGENDADA",
};
const input = { includedParticipantId: "inc-2", plannedVisitId: "v1", scheduledAt: "2099-02-01T12:00:00.000Z" };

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
      <MemoryRouter>
        <AuthContext.Provider value={auth}>
          <SchedulingProvider>{children}</SchedulingProvider>
        </AuthContext.Provider>
      </MemoryRouter>
    );
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("SchedulingProvider — sessão real (RF12 / #3841)", () => {
  it("carrega os agendamentos do estudo pela API", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([existing]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });

    expect(result.current.getState("s1")).toEqual({ loading: true, error: null });
    await act(() => result.current.loadScheduledVisits("s1"));

    await waitFor(() => expect(result.current.getScheduledVisits("s1")).toEqual([existing]));
    expect(result.current.getState("s1")).toEqual({ loading: false, error: null });
    expect(fetchMock.mock.calls[0][0]).toContain("/api/studies/s1/scheduled-visits");
  });

  it("falha de rede ou servidor vira mensagem de erro, não lista vazia", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    await act(() => result.current.loadScheduledVisits("s1"));
    expect(result.current.getState("s1").error).toMatch(/servidor/i);
    expect(result.current.getState("s1").loading).toBe(false);
  });

  it.each([200, 500, 401])("ignora respostas atrasadas com HTTP %i após uma nova consulta do mesmo estudo", async (status) => {
    let resolveInitial!: (response: Response) => void;
    const initialResponse = new Promise<Response>((resolve) => { resolveInitial = resolve; });
    const updated: ScheduledVisit = { ...existing, scheduledAt: "2099-02-20T12:30:00Z" };
    vi.stubGlobal("fetch", vi.fn()
      .mockReturnValueOnce(initialResponse)
      .mockResolvedValueOnce(new Response(JSON.stringify([updated]), { status: 200 })));
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    let initialLoad!: Promise<void>;
    act(() => { initialLoad = result.current.loadScheduledVisits("s1"); });

    await act(() => result.current.loadScheduledVisits("s1"));
    expect(result.current.getScheduledVisits("s1")).toEqual([updated]);
    await act(async () => {
      resolveInitial(new Response(status === 200 ? JSON.stringify([existing]) : null, { status }));
      await initialLoad;
    });

    expect(result.current.getScheduledVisits("s1")).toEqual([updated]);
    expect(result.current.getState("s1")).toEqual({ loading: false, error: null });
  });

  it("mantém consultas concorrentes de estudos diferentes independentes", async () => {
    let resolveFirstStudy!: (response: Response) => void;
    const firstResponse = new Promise<Response>((resolve) => { resolveFirstStudy = resolve; });
    const otherStudy: ScheduledVisit = { ...existing, id: "sv-2", studyId: "s2" };
    vi.stubGlobal("fetch", vi.fn()
      .mockReturnValueOnce(firstResponse)
      .mockResolvedValueOnce(new Response(JSON.stringify([otherStudy]), { status: 200 })));
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    let firstLoad!: Promise<void>;
    act(() => { firstLoad = result.current.loadScheduledVisits("s1"); });

    await act(() => result.current.loadScheduledVisits("s2"));
    await act(async () => {
      resolveFirstStudy(new Response(JSON.stringify([existing]), { status: 200 }));
      await firstLoad;
    });

    expect(result.current.getScheduledVisits("s1")).toEqual([existing]);
    expect(result.current.getScheduledVisits("s2")).toEqual([otherStudy]);
    expect(result.current.getState("s1")).toEqual({ loading: false, error: null });
    expect(result.current.getState("s2")).toEqual({ loading: false, error: null });
  });

  it("agenda pela API e só mostra o item depois da resposta 201", async () => {
    const created: ScheduledVisit = { ...existing, id: "sv-2", includedParticipantId: "inc-2" };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([existing]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(created), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    await act(() => result.current.loadScheduledVisits("s1"));

    await act(async () => {
      await result.current.scheduleVisit("s1", input);
    });

    const [url, config] = fetchMock.mock.calls[1];
    expect(url).toContain("/api/studies/s1/scheduled-visits");
    expect(config.method).toBe("POST");
    expect(JSON.parse(config.body)).toEqual(input);
    expect(result.current.getScheduledVisits("s1")).toEqual([existing, created]);
  });

  it("agendamento recusado (409) lança o erro e não altera a lista", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([existing]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "Já agendado." }), { status: 409 }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    await act(() => result.current.loadScheduledVisits("s1"));

    await expect(result.current.scheduleVisit("s1", input)).rejects.toMatchObject({ status: 409 });
    expect(result.current.getScheduledVisits("s1")).toEqual([existing]);
  });

  it("registra a situação pela API (PATCH) e atualiza o item com a resposta", async () => {
    const realized: ScheduledVisit = { ...existing, status: "REALIZADA" };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([existing]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(realized), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    await act(() => result.current.loadScheduledVisits("s1"));

    await act(async () => {
      await result.current.updateVisitStatus("s1", "sv-1", "REALIZADA");
    });

    const [url, config] = fetchMock.mock.calls[1];
    expect(url).toContain("/api/studies/s1/scheduled-visits/sv-1/status");
    expect(config.method).toBe("PATCH");
    expect(JSON.parse(config.body)).toEqual({ status: "REALIZADA" });
    expect(result.current.getScheduledVisits("s1")).toEqual([realized]);
  });

  it("transição recusada (409) lança o erro e não altera a situação na tela", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([existing]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "Transição não permitida." }), { status: 409 }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    await act(() => result.current.loadScheduledVisits("s1"));

    await expect(result.current.updateVisitStatus("s1", "sv-1", "CANCELADA")).rejects.toMatchObject({
      status: 409,
    });
    expect(result.current.getScheduledVisits("s1")[0].status).toBe("AGENDADA");
  });

  it("só atualiza o item pedido, sem mexer nos demais", async () => {
    const other: ScheduledVisit = { ...existing, id: "sv-9", includedParticipantId: "inc-9" };
    const absent: ScheduledVisit = { ...existing, status: "AUSENTE" };
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify([existing, other]), { status: 200 }))
        .mockResolvedValueOnce(new Response(JSON.stringify(absent), { status: 200 })),
    );
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(false) });
    await act(() => result.current.loadScheduledVisits("s1"));
    await act(async () => {
      await result.current.updateVisitStatus("s1", "sv-1", "AUSENTE");
    });
    expect(result.current.getScheduledVisits("s1")).toEqual([absent, other]);
  });
});

describe("SchedulingProvider — demonstração", () => {
  it("não chama a API e mantém os agendamentos em memória", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useScheduling(), { wrapper: wrapperFor(true) });
    await act(() => result.current.loadScheduledVisits("s1"));
    await act(async () => {
      await result.current.scheduleVisit("s1", input);
    });
    expect(result.current.getScheduledVisits("s1")).toHaveLength(1);
    expect(result.current.getState("s1")).toEqual({ loading: false, error: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
