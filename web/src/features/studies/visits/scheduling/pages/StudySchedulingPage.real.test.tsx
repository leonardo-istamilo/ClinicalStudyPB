import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { SchedulingProvider } from "../context/SchedulingProvider";
import { StudySchedulingPage } from "./StudySchedulingPage";

vi.mock("../../../context/StudiesContext", () => ({
  useStudies: () => ({ studies: [{ id: "s1", title: "Estudo A" }], findStudyById: vi.fn() }),
}));
vi.mock("../../context/VisitsContext", () => ({
  useVisits: () => ({
    // Visita prevista não carregada: o nome deve vir do próprio agendamento.
    getVisits: () => [],
    getState: () => ({ loading: false, error: null }),
    loadVisits: vi.fn().mockResolvedValue(undefined),
  }),
}));
vi.mock("../hooks/useSchedulableParticipants", () => ({
  useSchedulableParticipants: () => ({
    participants: [
      { id: "inc-1", candidateId: "c1", name: "Maria Fictícia", code: "CAND-001", includedAt: "2026-11-01T12:00:00.000Z" },
    ],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

const scheduled = {
  id: "sv-1",
  studyId: "s1",
  includedParticipantId: "inc-1",
  plannedVisitId: "v1",
  plannedVisitName: "Triagem",
  scheduledAt: "2099-01-10T12:30:00Z",
  status: "AGENDADA",
};

function setup(role: "COORDENADOR" | "PESQUISADOR") {
  const auth = {
    user: { id: "u1", name: "Teste", email: "t@t.com", role },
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
  render(
    <MemoryRouter initialEntries={["/studies/s1/scheduling"]}>
      <AuthContext.Provider value={auth}>
        <SchedulingProvider>
          <Routes>
            <Route path="/studies/:studyId/scheduling" element={<StudySchedulingPage />} />
          </Routes>
        </SchedulingProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("StudySchedulingPage — sessão real (RF12 / #3841)", () => {
  it("lista os agendamentos vindos da API, com o nome da visita da resposta", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([scheduled]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    setup("COORDENADOR");

    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(within(row).getByText("Triagem")).toBeInTheDocument();
    expect(within(row).getByText("Agendada")).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toContain("/api/studies/s1/scheduled-visits");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer jwt");
  });

  it("COORDENADOR vê + Agendar visita e as ações de situação na sessão real (#3867)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify([scheduled]), { status: 200 })));
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(screen.getByRole("link", { name: "+ Agendar visita" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Ações" })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /Registrar realização/ })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /Registrar ausência/ })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /Cancelar visita/ })).toBeInTheDocument();
  });

  it("registra a realização pela API e mostra a situação salva depois da resposta 200", async () => {
    const fetchMock = vi.fn<typeof fetch>((_input, init) =>
      Promise.resolve(
        init?.method === "PATCH"
          ? new Response(JSON.stringify({ ...scheduled, status: "REALIZADA" }), { status: 200 })
          : new Response(JSON.stringify([scheduled]), { status: 200 }),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    await user.click(within(row).getByRole("button", { name: /Registrar realização/ }));
    expect(screen.getByRole("note")).toHaveTextContent(/histórico da visita/);
    // Antes de confirmar nada é enviado.
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "PATCH")).toBe(false);
    await user.click(screen.getByRole("button", { name: "Confirmar realização" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/registrada como realizada/);
    const patch = fetchMock.mock.calls.find(([, init]) => init?.method === "PATCH")!;
    expect(String(patch[0])).toContain("/api/studies/s1/scheduled-visits/sv-1/status");
    expect(JSON.parse(String(patch[1]!.body))).toEqual({ status: "REALIZADA" });
    expect(within(row).getByText("Realizada")).toBeInTheDocument();
    expect(within(row).getByText("Situação final")).toBeInTheDocument();
  });

  it("não mostra sucesso quando a API recusa (409): exibe a mensagem e atualiza a lista", async () => {
    let listCalls = 0;
    const fetchMock = vi.fn<typeof fetch>((_input, init) => {
      if (init?.method === "PATCH") {
        return Promise.resolve(
          new Response(JSON.stringify({ message: "Transição de situação não permitida." }), { status: 409 }),
        );
      }
      listCalls += 1;
      // Depois da recusa, a lista salva já mostra a situação final registrada por outro usuário.
      const status = listCalls === 1 ? "AGENDADA" : "AUSENTE";
      return Promise.resolve(new Response(JSON.stringify([{ ...scheduled, status }]), { status: 200 }));
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    await user.click(within(row).getByRole("button", { name: /Registrar realização/ }));
    await user.click(screen.getByRole("button", { name: "Confirmar realização" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Transição de situação não permitida.");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(await within(row).findByText("Ausente")).toBeInTheDocument();
  });

  it("PESQUISADOR consulta a lista sem botão de agendar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify([scheduled]), { status: 200 })));
    setup("PESQUISADOR");
    await screen.findByText("Maria Fictícia");
    expect(screen.queryByRole("link", { name: "+ Agendar visita" })).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Ações" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Registrar realização/ })).not.toBeInTheDocument();
  });

  it("mostra o erro e permite tentar de novo quando a API falha", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    setup("COORDENADOR");
    expect(await screen.findByText(/servidor apresentou um problema/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
    expect(screen.queryByText("Nenhuma visita agendada neste estudo.")).not.toBeInTheDocument();
  });

  it("lista vazia da API mostra o estado vazio", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("[]", { status: 200 })));
    setup("COORDENADOR");
    expect(await screen.findByText("Nenhuma visita agendada neste estudo.")).toBeInTheDocument();
  });
});
