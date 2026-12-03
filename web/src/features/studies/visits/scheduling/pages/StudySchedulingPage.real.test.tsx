import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { SchedulingProvider } from "../context/SchedulingProvider";
import { StudySchedulingPage } from "./StudySchedulingPage";

vi.mock("../../../context/StudiesContext", () => ({
  useStudies: () => ({
    studies: [{ id: "s1", title: "Estudo A" }],
    findStudyById: vi.fn(),
  }),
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
      {
        id: "inc-1",
        candidateId: "c1",
        name: "Maria Fictícia",
        code: "CAND-001",
        includedAt: "2026-11-01T12:00:00.000Z",
      },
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

function isAttendancePath(input: RequestInfo | URL) {
  return /\/(visit-confirmations|reschedule-requests)$/.test(String(input));
}

function schedulingResponse(input: RequestInfo | URL) {
  return new Response(
    JSON.stringify(isAttendancePath(input) ? [] : [scheduled]),
    { status: 200 },
  );
}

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
            <Route
              path="/studies/:studyId/scheduling"
              element={<StudySchedulingPage />}
            />
            <Route path="/403" element={<p>Acesso negado</p>} />
          </Routes>
        </SchedulingProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("StudySchedulingPage — sessão real (RF12 / #3841)", () => {
  it("lista os agendamentos vindos da API, com o nome da visita da resposta", async () => {
    const fetchMock = vi.fn<typeof fetch>((input) =>
      Promise.resolve(schedulingResponse(input)),
    );
    vi.stubGlobal("fetch", fetchMock);
    setup("COORDENADOR");

    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(within(row).getByText("Triagem")).toBeInTheDocument();
    expect(within(row).getByText("Agendada")).toBeInTheDocument();
    const get = fetchMock.mock.calls.find(([input]) =>
      String(input).endsWith("/scheduled-visits"),
    )!;
    expect(String(get[0])).toContain("/api/studies/s1/scheduled-visits");
    expect(new Headers(get[1]?.headers).get("Authorization")).toBe(
      "Bearer jwt",
    );
  });

  it("COORDENADOR vê + Agendar visita e as ações de situação na sessão real (#3867)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>((input) =>
        Promise.resolve(schedulingResponse(input)),
      ),
    );
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(
      screen.getByRole("link", { name: "+ Agendar visita" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Ações" }),
    ).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: /Registrar realização/ }),
    ).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: /Registrar ausência/ }),
    ).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: /Cancelar visita/ }),
    ).toBeInTheDocument();
  });

  it("registra a realização pela API e mostra a situação salva depois da resposta 200", async () => {
    const fetchMock = vi.fn<typeof fetch>((_input, init) =>
      Promise.resolve(
        init?.method === "PATCH"
          ? new Response(
              JSON.stringify({ ...scheduled, status: "REALIZADA" }),
              { status: 200 },
            )
          : schedulingResponse(_input),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    await user.click(
      within(row).getByRole("button", { name: /Registrar realização/ }),
    );
    expect(screen.getByRole("note")).toHaveTextContent(/histórico da visita/);
    // Antes de confirmar nada é enviado.
    expect(
      fetchMock.mock.calls.some(([, init]) => init?.method === "PATCH"),
    ).toBe(false);
    await user.click(
      screen.getByRole("button", { name: "Confirmar realização" }),
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      /registrada como realizada/,
    );
    const patch = fetchMock.mock.calls.find(
      ([, init]) => init?.method === "PATCH",
    )!;
    expect(String(patch[0])).toContain(
      "/api/studies/s1/scheduled-visits/sv-1/status",
    );
    expect(JSON.parse(String(patch[1]!.body))).toEqual({ status: "REALIZADA" });
    expect(within(row).getByText("Realizada")).toBeInTheDocument();
    expect(within(row).getByText("Situação final")).toBeInTheDocument();
  });

  it("não mostra sucesso quando a API recusa (409): exibe a mensagem e atualiza a lista", async () => {
    let listCalls = 0;
    const fetchMock = vi.fn<typeof fetch>((_input, init) => {
      if (init?.method === "PATCH") {
        return Promise.resolve(
          new Response(
            JSON.stringify({ message: "Transição de situação não permitida." }),
            { status: 409 },
          ),
        );
      }
      if (isAttendancePath(_input))
        return Promise.resolve(new Response("[]", { status: 200 }));
      listCalls += 1;
      // Depois da recusa, a lista salva já mostra a situação final registrada por outro usuário.
      const status = listCalls === 1 ? "AGENDADA" : "AUSENTE";
      return Promise.resolve(
        new Response(JSON.stringify([{ ...scheduled, status }]), {
          status: 200,
        }),
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    await user.click(
      within(row).getByRole("button", { name: /Registrar realização/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Confirmar realização" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Transição de situação não permitida.",
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(await within(row).findByText("Ausente")).toBeInTheDocument();
  });

  it("PESQUISADOR consulta a lista sem botão de agendar", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>((input) =>
        Promise.resolve(schedulingResponse(input)),
      ),
    );
    setup("PESQUISADOR");
    await screen.findByText("Maria Fictícia");
    expect(
      screen.queryByRole("link", { name: "+ Agendar visita" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("columnheader", { name: "Ações" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Registrar realização/ }),
    ).not.toBeInTheDocument();
  });

  it("mostra o erro e permite tentar de novo quando a API falha", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>((input) =>
        Promise.resolve(
          isAttendancePath(input)
            ? new Response("[]", { status: 200 })
            : new Response(null, { status: 500 }),
        ),
      ),
    );
    setup("COORDENADOR");
    expect(
      await screen.findByText(/servidor apresentou um problema/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Nenhuma visita agendada neste estudo."),
    ).not.toBeInTheDocument();
  });

  it("lista vazia da API mostra o estado vazio", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() =>
        Promise.resolve(new Response("[]", { status: 200 })),
      ),
    );
    setup("COORDENADOR");
    expect(
      await screen.findByText("Nenhuma visita agendada neste estudo."),
    ).toBeInTheDocument();
  });
});

const confirmation = {
  id: "conf-1",
  scheduledVisitId: "sv-1",
  studyId: "s1",
  participantId: "inc-1",
  note: "Estarei presente",
  confirmedAt: "2026-12-01T10:00:00Z",
  confirmedById: "u2",
};
const reschedule = {
  id: "req-1",
  studyId: "s1",
  scheduledVisitId: "sv-1",
  participantId: "inc-1",
  participantCode: "CAND-001",
  plannedVisitName: "Triagem",
  currentScheduledAt: scheduled.scheduledAt,
  proposedAt: "2099-01-12T15:00:00Z",
  reason: "Compromisso pessoal",
  status: "PENDENTE",
  requestedAt: "2026-12-01T11:00:00Z",
  requestedById: "u2",
  processedAt: null,
  processedById: null,
  decisionNote: null,
};

function attendanceFetch(
  options: {
    conflict?: boolean;
    failFirstRead?: boolean;
    finalVisit?: boolean;
    forbidden?: boolean;
  } = {},
) {
  let approved = false;
  let status = "PENDENTE";
  let observation: string | null = null;
  let failed = false;
  const json = (value: unknown, status = 200) =>
    Promise.resolve(new Response(JSON.stringify(value), { status }));
  return vi.fn<typeof fetch>((input, init) => {
    const url = String(input);
    if (url.endsWith("/process")) {
      if (options.forbidden) return json({ message: "Sem acesso" }, 403);
      if (options.conflict) {
        status = "REJEITADA";
        return json({ message: "Solicitação já processada" }, 409);
      }
      const body = JSON.parse(String(init?.body));
      approved = body.decision === "APROVAR";
      status = approved ? "APROVADA" : "REJEITADA";
      observation = body.decisionNote;
      return json({ ...reschedule, status, decisionNote: observation });
    }
    if (url.endsWith("/visit-confirmations"))
      return json(approved ? [] : [confirmation]);
    if (url.endsWith("/reschedule-requests")) {
      if (options.failFirstRead && !failed) {
        failed = true;
        return json({ message: "Falha RF19" }, 500);
      }
      return json([{ ...reschedule, status, decisionNote: observation }]);
    }
    if (url.endsWith("/scheduled-visits"))
      return json([
        {
          ...scheduled,
          status: options.finalVisit ? "REALIZADA" : "AGENDADA",
          scheduledAt: approved ? reschedule.proposedAt : scheduled.scheduledAt,
        },
      ]);
    return json({ message: "Endpoint inesperado" }, 404);
  });
}

describe("StudySchedulingPage — RF19 (#4182)", () => {
  it("preserva a atualização manual quando a consulta inicial atrasada termina depois", async () => {
    let resolveInitial!: (response: Response) => void;
    const initialResponse = new Promise<Response>((resolve) => { resolveInitial = resolve; });
    const updatedDate = "2099-02-20T12:30:00Z";
    let initialFetch: Promise<Response> | undefined;
    const fetchMock = vi.fn<typeof fetch>((input) => {
      if (isAttendancePath(input)) return Promise.resolve(new Response("[]", { status: 200 }));
      if (!initialFetch) {
        initialFetch = initialResponse;
        return initialResponse;
      }
      return Promise.resolve(new Response(JSON.stringify([{ ...scheduled, scheduledAt: updatedDate }]), { status: 200 }));
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    setup("COORDENADOR");
    const refresh = screen.getByRole("button", { name: "Atualizar agendamentos e solicitações" });
    await waitFor(() => expect(refresh).toBeEnabled());
    await user.click(refresh);
    const updatedLabel = new Date(updatedDate).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    expect(await screen.findByText(updatedLabel)).toBeInTheDocument();

    await act(async () => {
      resolveInitial(new Response(JSON.stringify([scheduled]), { status: 200 }));
      await initialResponse;
    });

    expect(screen.getByText(updatedLabel)).toBeInTheDocument();
    const oldLabel = new Date(scheduled.scheduledAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    expect(screen.queryByText(oldLabel)).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("exibe confirmações e pedidos reais na visita correspondente", async () => {
    const fetchMock = attendanceFetch();
    vi.stubGlobal("fetch", fetchMock);
    setup("COORDENADOR");
    const row = (await screen.findByText("Presença confirmada")).closest("tr")!;
    expect(within(row).getByText("Reagendamento pendente")).toBeInTheDocument();
    expect(within(row).getByText(/Compromisso pessoal/)).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: "Processar solicitação" }),
    ).toBeInTheDocument();
  });

  it("aprova com confirmação, atualiza a data e remove a confirmação antiga", async () => {
    const fetchMock = attendanceFetch();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    setup("COORDENADOR");
    await user.click(
      await screen.findByRole("button", { name: "Processar solicitação" }),
    );
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    ).toBeDisabled();
    await user.type(
      within(dialog).getByRole("textbox", { name: /Observação da decisão/ }),
      "Autorizado",
    );
    await user.click(within(dialog).getByRole("checkbox"));
    await user.click(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    );
    expect(
      await screen.findByText("Reagendamento aprovado com sucesso."),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Reagendamento aprovado"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Presença confirmada")).not.toBeInTheDocument();
    expect(screen.getByText("Sem confirmação registrada")).toBeInTheDocument();
    const row = screen.getByText("Maria Fictícia").closest("tr")!;
    expect(
      within(row).getByText(
        new Date(reschedule.proposedAt).toLocaleString("pt-BR", {
          dateStyle: "short",
          timeStyle: "short",
        }),
      ),
    ).toBeInTheDocument();
    const patch = fetchMock.mock.calls.find(
      ([, init]) => init?.method === "PATCH",
    )!;
    expect(String(patch[0])).toContain(
      "/api/studies/s1/reschedule-requests/req-1/process",
    );
    expect(JSON.parse(String(patch[1]?.body))).toEqual({
      decision: "APROVAR",
      decisionNote: "Autorizado",
    });
    expect(
      screen.queryByRole("button", { name: "Processar solicitação" }),
    ).not.toBeInTheDocument();
  });

  it("rejeita sem alterar data ou confirmação", async () => {
    vi.stubGlobal("fetch", attendanceFetch());
    const user = userEvent.setup();
    setup("COORDENADOR");
    await user.click(
      await screen.findByRole("button", { name: "Processar solicitação" }),
    );
    await user.click(
      screen.getByRole("radio", { name: "Rejeitar solicitação" }),
    );
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Confirmar decisão" }));
    expect(
      await screen.findByText(
        "Solicitação de reagendamento rejeitada com sucesso.",
      ),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Reagendamento rejeitado"),
    ).toBeInTheDocument();
    expect(screen.getByText("Presença confirmada")).toBeInTheDocument();
    expect(
      screen.getByText(
        new Date(scheduled.scheduledAt).toLocaleString("pt-BR", {
          dateStyle: "short",
          timeStyle: "short",
        }),
      ),
    ).toBeInTheDocument();
  });

  it("não envia PATCH ao voltar do diálogo", async () => {
    const fetchMock = attendanceFetch();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    setup("COORDENADOR");
    await user.click(
      await screen.findByRole("button", { name: "Processar solicitação" }),
    );
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(([, init]) => init?.method === "PATCH"),
    ).toBe(false);
  });

  it("pesquisador pode consultar mas não processar", async () => {
    vi.stubGlobal("fetch", attendanceFetch());
    setup("PESQUISADOR");
    expect(await screen.findByText("Presença confirmada")).toBeInTheDocument();
    expect(screen.getByText("Reagendamento pendente")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Processar solicitação" }),
    ).not.toBeInTheDocument();
  });

  it("409 não exibe sucesso e bloqueia reenvio; lista reflete o servidor", async () => {
    vi.stubGlobal("fetch", attendanceFetch({ conflict: true }));
    const user = userEvent.setup();
    setup("COORDENADOR");
    await user.click(
      await screen.findByRole("button", { name: "Processar solicitação" }),
    );
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Confirmar decisão" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Solicitação já processada",
    );
    expect(
      screen.getByRole("button", { name: "Confirmar decisão" }),
    ).toBeDisabled();
    expect(
      await screen.findByText("Reagendamento rejeitado"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Reagendamento aprovado com sucesso."),
    ).not.toBeInTheDocument();
  });

  it("falha de consulta não vira lista vazia e pode ser recuperada", async () => {
    vi.stubGlobal("fetch", attendanceFetch({ failFirstRead: true }));
    const user = userEvent.setup();
    setup("COORDENADOR");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível consultar confirmações e reagendamentos",
    );
    expect(
      screen.queryByText("Sem confirmação registrada"),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Tentar consultar RF19 novamente" }),
    );
    expect(
      await screen.findByText("Reagendamento pendente"),
    ).toBeInTheDocument();
  });

  it("redireciona para acesso negado se o servidor recusar processamento com 403", async () => {
    vi.stubGlobal("fetch", attendanceFetch({ forbidden: true }));
    const user = userEvent.setup();
    setup("COORDENADOR");
    await user.click(
      await screen.findByRole("button", { name: "Processar solicitação" }),
    );
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Confirmar decisão" }));
    expect(await screen.findByText("Acesso negado")).toBeInTheDocument();
  });

  it("não oferece aprovação de visita finalizada, mas permite rejeitar o pedido pendente", async () => {
    vi.stubGlobal("fetch", attendanceFetch({ finalVisit: true }));
    const user = userEvent.setup();
    setup("COORDENADOR");
    await user.click(
      await screen.findByRole("button", { name: "Processar solicitação" }),
    );
    expect(
      screen.getByRole("radio", { name: "Aprovar reagendamento" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("radio", { name: "Rejeitar solicitação" }),
    ).toBeChecked();
  });
});
