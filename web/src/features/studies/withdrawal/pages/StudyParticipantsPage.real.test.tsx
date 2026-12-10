import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../auth/context/AuthContext";
import { WithdrawalProvider } from "../context/WithdrawalProvider";
import { StudyParticipantsPage } from "./StudyParticipantsPage";

vi.mock("../../context/StudiesContext", () => ({
  useStudies: () => ({
    studies: [{ id: "s1", title: "Estudo A" }],
    findStudyById: vi.fn(),
  }),
}));
vi.mock("../../../candidates/context/CandidatesContext", () => ({
  useCandidates: () => ({
    candidates: [
      { id: "c1", studyId: "s1", name: "Maria Fictícia", code: "CAND-001" },
      { id: "c2", studyId: "s1", name: "João Fictício", code: "CAND-002" },
    ],
    getInclusionPreview: () => undefined,
  }),
}));

const active = {
  id: "inc-1",
  studyId: "s1",
  candidateId: "c1",
  includedAt: "2026-11-01T12:00:00Z",
  withdrawnAt: null,
};
const alreadyWithdrawn = {
  id: "inc-2",
  studyId: "s1",
  candidateId: "c2",
  includedAt: "2026-11-02T12:00:00Z",
  withdrawnAt: "2026-11-10T15:00:00Z",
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
    <MemoryRouter initialEntries={["/studies/s1/participants"]}>
      <AuthContext.Provider value={auth}>
        <WithdrawalProvider>
          <Routes>
            <Route
              path="/studies/:studyId/participants"
              element={<StudyParticipantsPage />}
            />
            <Route path="/403" element={<p>Acesso negado</p>} />
          </Routes>
        </WithdrawalProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const isPost = (init?: RequestInit) => init?.method === "POST";

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status });
const isRequestList = (input: RequestInfo | URL) =>
  String(input).endsWith("/withdrawal-requests");

function stubRf16Fetch(fetchMock: typeof fetch) {
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    isRequestList(input) ? Promise.resolve(json([])) : fetchMock(input, init),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("StudyParticipantsPage — sessão real (RF16 / #3854)", () => {
  it("mostra como retirado quem a API já devolve retirado (situação recuperada após F5)", async () => {
    stubRf16Fetch(
      vi
        .fn()
        .mockImplementation(() =>
          Promise.resolve(json([active, alreadyWithdrawn])),
        ),
    );
    setup("COORDENADOR");

    const withdrawnRow = (await screen.findByText("João Fictício")).closest(
      "tr",
    )!;
    expect(within(withdrawnRow).getByText("Retirado")).toBeInTheDocument();
    expect(
      within(withdrawnRow).queryByRole("button", {
        name: /Registrar retirada/,
      }),
    ).not.toBeInTheDocument();
    expect(
      within(withdrawnRow).getByText("Retirada registrada"),
    ).toBeInTheDocument();

    const activeRow = screen.getByText("Maria Fictícia").closest("tr")!;
    expect(within(activeRow).getByText("Ativo")).toBeInTheDocument();
    expect(
      within(activeRow).getByRole("button", {
        name: /Registrar retirada de Maria/,
      }),
    ).toBeInTheDocument();
  });

  it("registra pela API e só então mostra Retirado, com o aviso das visitas canceladas", async () => {
    const fetchMock = vi.fn<typeof fetch>((_input, init) =>
      Promise.resolve(
        isPost(init)
          ? new Response(
              JSON.stringify({
                participantId: "inc-1",
                studyId: "s1",
                withdrawnAt: "2026-11-20T15:00:00Z",
                reason: null,
                registeredById: "u1",
                cancelledVisits: 2,
              }),
              { status: 201 },
            )
          : new Response(JSON.stringify([active]), { status: 200 }),
      ),
    );
    stubRf16Fetch(fetchMock);
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    const registerButton = within(row).getByRole("button", {
      name: /Registrar retirada de Maria/,
    });
    await waitFor(() => expect(registerButton).toBeEnabled());
    await user.click(registerButton);
    expect(screen.getByRole("note")).toHaveTextContent(
      /visitas ainda agendadas serão canceladas/,
    );
    // Antes da confirmação nada é enviado.
    expect(fetchMock.mock.calls.some(([, init]) => isPost(init))).toBe(false);

    await user.click(screen.getByRole("checkbox"));
    await user.click(
      screen.getByRole("button", { name: "Registrar retirada" }),
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Retirada de Maria Fictícia registrada com sucesso. 2 visitas agendadas foram canceladas.",
    );
    const post = fetchMock.mock.calls.find(([, init]) => isPost(init))!;
    expect(String(post[0])).toContain(
      "/api/studies/s1/included-participants/inc-1/withdrawal",
    );
    expect(post[1]!.headers).toMatchObject({ Authorization: "Bearer jwt" });
    expect(within(row).getByText("Retirado")).toBeInTheDocument();
    expect(
      within(row).queryByRole("button", { name: /Registrar retirada/ }),
    ).not.toBeInTheDocument();
  });

  it("não mostra sucesso quando a API recusa (409): exibe a mensagem e atualiza a lista", async () => {
    let listCalls = 0;
    const fetchMock = vi.fn<typeof fetch>((_input, init) => {
      if (isPost(init)) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              message: "O participante já foi retirado do estudo",
            }),
            { status: 409 },
          ),
        );
      }
      listCalls += 1;
      // Depois da recusa, a lista salva já mostra a retirada feita por outro usuário.
      const list =
        listCalls === 1
          ? [active]
          : [{ ...active, withdrawnAt: "2026-11-20T15:00:00Z" }];
      return Promise.resolve(
        new Response(JSON.stringify(list), { status: 200 }),
      );
    });
    stubRf16Fetch(fetchMock);
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    const registerButton = within(row).getByRole("button", {
      name: /Registrar retirada de Maria/,
    });
    await waitFor(() => expect(registerButton).toBeEnabled());
    await user.click(registerButton);
    await user.click(screen.getByRole("checkbox"));
    await user.click(
      screen.getByRole("button", { name: "Registrar retirada" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "O participante já foi retirado do estudo",
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    // Fecha o diálogo e confere que a lista passou a refletir o que está salvo.
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    const updated = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(await within(updated).findByText("Retirado")).toBeInTheDocument();
  });

  it("falha de conexão não vira retirada registrada", async () => {
    const fetchMock = vi.fn<typeof fetch>((_input, init) =>
      isPost(init)
        ? Promise.reject(new TypeError("Failed to fetch"))
        : Promise.resolve(
            new Response(JSON.stringify([active]), { status: 200 }),
          ),
    );
    stubRf16Fetch(fetchMock);
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    const registerButton = within(row).getByRole("button", {
      name: /Registrar retirada de Maria/,
    });
    await waitFor(() => expect(registerButton).toBeEnabled());
    await user.click(registerButton);
    await user.click(screen.getByRole("checkbox"));
    await user.click(
      screen.getByRole("button", { name: "Registrar retirada" }),
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(within(row).getByText("Ativo")).toBeInTheDocument();
  });

  it("PESQUISADOR vê a situação, mas não registra retirada", async () => {
    stubRf16Fetch(
      vi
        .fn()
        .mockImplementation(() =>
          Promise.resolve(json([active, alreadyWithdrawn])),
        ),
    );
    setup("PESQUISADOR");
    await screen.findByText("Maria Fictícia");
    expect(screen.getByText("Retirado")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Registrar retirada/ }),
    ).not.toBeInTheDocument();
  });
});

const pendingRequest = {
  id: "request-1",
  studyId: "s1",
  participantId: "inc-1",
  participantCode: "CAND-001",
  reason: "Motivos pessoais",
  status: "PENDENTE",
  requestedAt: "2026-11-25T12:00:00Z",
  requestedById: "participant-user",
  processedAt: null,
  processedById: null,
  cancelledVisits: null,
};

function stubRf20({
  status = 200,
  initial = "PENDENTE",
}: { status?: number; initial?: string } = {}) {
  let request = {
    ...pendingRequest,
    status: initial,
    processedAt: null as string | null,
    processedById: null as string | null,
    cancelledVisits: null as number | null,
  };
  let participant = {
    ...active,
    withdrawnAt:
      initial === "EFETIVADA"
        ? "2026-11-26T12:00:00Z"
        : (null as string | null),
  };
  const fetchMock = vi.fn<typeof fetch>((input, init) => {
    const url = String(input);
    if (url.endsWith("/request-1/process") && init?.method === "PATCH") {
      if (status !== 200)
        return Promise.resolve(
          json({ message: "Esta solicitação já foi processada" }, status),
        );
      const approved = JSON.parse(String(init.body)).decision === "APROVAR";
      request = {
        ...request,
        status: approved ? "EFETIVADA" : "REJEITADA",
        processedAt: "2026-11-26T12:00:00Z",
        processedById: "u1",
        cancelledVisits: approved ? 2 : null,
      };
      if (approved)
        participant = { ...participant, withdrawnAt: request.processedAt };
      return Promise.resolve(json(request));
    }
    if (isRequestList(input)) return Promise.resolve(json([request]));
    if (url.endsWith("/included-participants"))
      return Promise.resolve(json([participant, alreadyWithdrawn]));
    return Promise.reject(new Error(`Unexpected request: ${url}`));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function openRequest(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    await screen.findByRole("button", {
      name: /Processar solicitação de Maria/,
    }),
  );
  return screen.getByRole("dialog");
}

const patchCalls = (mock: ReturnType<typeof stubRf20>) =>
  mock.mock.calls.filter(([, init]) => init?.method === "PATCH");

describe("StudyParticipantsPage — solicitações de retirada (RF20 / #4194)", () => {
  it("exibe solicitação, exige confirmação e efetiva pela API, atualizando as duas listagens", async () => {
    const fetchMock = stubRf20();
    const user = setup("COORDENADOR");
    const dialog = await openRequest(user);
    expect(within(dialog).getByText("Motivos pessoais")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Registrar retirada de Maria/ }),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    ).toBeDisabled();
    expect(patchCalls(fetchMock)).toHaveLength(0);
    await user.click(within(dialog).getByRole("checkbox"));
    await user.click(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    );
    expect(
      await screen.findByText(
        /Retirada de Maria Fictícia efetivada com sucesso.*2 visitas/,
      ),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Solicitação efetivada"),
    ).toBeInTheDocument();
    const row = screen.getByText("Maria Fictícia").closest("tr")!;
    expect(within(row).getByText("Retirado")).toBeInTheDocument();
    expect(
      within(row).queryByRole("button", { name: /Processar solicitação/ }),
    ).not.toBeInTheDocument();
    expect(patchCalls(fetchMock)).toHaveLength(1);
    const [url, init] = patchCalls(fetchMock)[0];
    expect(String(url)).toContain(
      "/api/studies/s1/withdrawal-requests/request-1/process",
    );
    expect(init?.headers).toMatchObject({ Authorization: "Bearer jwt" });
    expect(JSON.parse(String(init?.body))).toEqual({ decision: "APROVAR" });
    expect(
      fetchMock.mock.calls.filter(([input]) => isRequestList(input)).length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).endsWith("/included-participants"),
      ).length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("rejeita a solicitação sem retirar o participante", async () => {
    const fetchMock = stubRf20();
    const user = setup("COORDENADOR");
    const dialog = await openRequest(user);
    await user.click(
      within(dialog).getByRole("radio", { name: "Rejeitar solicitação" }),
    );
    await user.click(within(dialog).getByRole("checkbox"));
    await user.click(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    );
    expect(
      await screen.findByText("Solicitação rejeitada"),
    ).toBeInTheDocument();
    const row = screen.getByText("Maria Fictícia").closest("tr")!;
    expect(within(row).getByText("Ativo")).toBeInTheDocument();
    expect(JSON.parse(String(patchCalls(fetchMock)[0][1]?.body))).toEqual({
      decision: "REJEITAR",
    });
  });

  it("reconhece a retirada efetivada se o cadastro ainda estiver desatualizado", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>((input) => {
      if (isRequestList(input)) {
        return Promise.resolve(json([{
          ...pendingRequest, status: "EFETIVADA", processedAt: "2026-11-26T12:00:00Z", processedById: "u1",
        }]));
      }
      if (String(input).endsWith("/included-participants")) return Promise.resolve(json([active]));
      return Promise.reject(new Error(`Unexpected request: ${String(input)}`));
    }));
    setup("COORDENADOR");

    expect(await screen.findByText("Solicitação efetivada")).toBeInTheDocument();
    const row = screen.getByText("Maria Fictícia").closest("tr")!;
    expect(within(row).getByText("Retirado")).toBeInTheDocument();
    expect(within(row).queryByRole("button", { name: /Registrar retirada/ })).not.toBeInTheDocument();
  });

  it("PESQUISADOR consulta o motivo e não processa", async () => {
    const fetchMock = stubRf20();
    setup("PESQUISADOR");
    expect(await screen.findByText("Retirada solicitada")).toBeInTheDocument();
    expect(screen.getByText("Motivo: Motivos pessoais")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Processar solicitação/ }),
    ).not.toBeInTheDocument();
    expect(patchCalls(fetchMock)).toHaveLength(0);
  });

  it("Voltar fecha o diálogo sem enviar decisão", async () => {
    const fetchMock = stubRf20();
    const user = setup("COORDENADOR");
    const dialog = await openRequest(user);
    await user.click(within(dialog).getByRole("button", { name: "Voltar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(patchCalls(fetchMock)).toHaveLength(0);
  });

  it("recupera solicitação já efetivada do servidor ao montar a página", async () => {
    stubRf20({ initial: "EFETIVADA" });
    setup("COORDENADOR");
    expect(
      await screen.findByText("Solicitação efetivada"),
    ).toBeInTheDocument();
    const row = screen.getByText("Maria Fictícia").closest("tr")!;
    expect(within(row).getByText("Retirado")).toBeInTheDocument();
    expect(within(row).queryByRole("button")).not.toBeInTheDocument();
  });

  it("409 mostra erro, bloqueia novo envio e consulta novamente", async () => {
    const fetchMock = stubRf20({ status: 409 });
    const user = setup("COORDENADOR");
    const dialog = await openRequest(user);
    await user.click(within(dialog).getByRole("checkbox"));
    await user.click(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Esta solicitação já foi processada",
    );
    expect(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    ).toBeDisabled();
    expect(screen.queryByText(/efetivada com sucesso/)).not.toBeInTheDocument();
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.filter(([input]) => isRequestList(input)).length,
      ).toBeGreaterThanOrEqual(2),
    );
  });

  it("403 do backend impede o processamento e redireciona para acesso negado", async () => {
    const fetchMock = stubRf20({ status: 403 });
    const user = setup("COORDENADOR");
    const dialog = await openRequest(user);
    await user.click(within(dialog).getByRole("checkbox"));
    await user.click(
      within(dialog).getByRole("button", { name: "Confirmar decisão" }),
    );
    expect(await screen.findByText("Acesso negado")).toBeInTheDocument();
    expect(screen.queryByText(/efetivada com sucesso/)).not.toBeInTheDocument();
    expect(patchCalls(fetchMock)).toHaveLength(1);
  });

  it("falha de consulta não é interpretada como ausência de solicitações; permite tentar novamente", async () => {
    let calls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>((input) => {
        if (isRequestList(input))
          return Promise.resolve(++calls === 1 ? json({}, 500) : json([]));
        return Promise.resolve(json([active]));
      }),
    );
    const user = setup("COORDENADOR");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível consultar as solicitações de retirada",
    );
    const register = await screen.findByRole("button", {
      name: /Registrar retirada de Maria/,
    });
    expect(register).toBeDisabled();
    await user.click(
      screen.getByRole("button", {
        name: "Tentar consultar solicitações novamente",
      }),
    );
    await waitFor(() => expect(register).toBeEnabled());
  });
});
