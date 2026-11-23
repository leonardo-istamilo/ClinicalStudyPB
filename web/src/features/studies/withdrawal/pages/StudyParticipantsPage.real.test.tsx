import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../auth/context/AuthContext";
import { WithdrawalProvider } from "../context/WithdrawalProvider";
import { StudyParticipantsPage } from "./StudyParticipantsPage";

vi.mock("../../context/StudiesContext", () => ({
  useStudies: () => ({ studies: [{ id: "s1", title: "Estudo A" }], findStudyById: vi.fn() }),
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

const active = { id: "inc-1", studyId: "s1", candidateId: "c1", includedAt: "2026-11-01T12:00:00Z", withdrawnAt: null };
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
            <Route path="/studies/:studyId/participants" element={<StudyParticipantsPage />} />
          </Routes>
        </WithdrawalProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const isPost = (init?: RequestInit) => init?.method === "POST";

afterEach(() => vi.unstubAllGlobals());

describe("StudyParticipantsPage — sessão real (RF16 / #3854)", () => {
  it("mostra como retirado quem a API já devolve retirado (situação recuperada após F5)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify([active, alreadyWithdrawn]), { status: 200 })),
    );
    setup("COORDENADOR");

    const withdrawnRow = (await screen.findByText("João Fictício")).closest("tr")!;
    expect(within(withdrawnRow).getByText("Retirado")).toBeInTheDocument();
    expect(within(withdrawnRow).queryByRole("button", { name: /Registrar retirada/ })).not.toBeInTheDocument();
    expect(within(withdrawnRow).getByText("Retirada registrada")).toBeInTheDocument();

    const activeRow = screen.getByText("Maria Fictícia").closest("tr")!;
    expect(within(activeRow).getByText("Ativo")).toBeInTheDocument();
    expect(within(activeRow).getByRole("button", { name: /Registrar retirada de Maria/ })).toBeInTheDocument();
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
    vi.stubGlobal("fetch", fetchMock);
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    await user.click(within(row).getByRole("button", { name: /Registrar retirada de Maria/ }));
    expect(screen.getByRole("note")).toHaveTextContent(/visitas ainda agendadas serão canceladas/);
    // Antes da confirmação nada é enviado.
    expect(fetchMock.mock.calls.some(([, init]) => isPost(init))).toBe(false);

    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Registrar retirada" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Retirada de Maria Fictícia registrada com sucesso. 2 visitas agendadas foram canceladas.",
    );
    const post = fetchMock.mock.calls.find(([, init]) => isPost(init))!;
    expect(String(post[0])).toContain("/api/studies/s1/included-participants/inc-1/withdrawal");
    expect(post[1]!.headers).toMatchObject({ Authorization: "Bearer jwt" });
    expect(within(row).getByText("Retirado")).toBeInTheDocument();
    expect(within(row).queryByRole("button", { name: /Registrar retirada/ })).not.toBeInTheDocument();
  });

  it("não mostra sucesso quando a API recusa (409): exibe a mensagem e atualiza a lista", async () => {
    let listCalls = 0;
    const fetchMock = vi.fn<typeof fetch>((_input, init) => {
      if (isPost(init)) {
        return Promise.resolve(
          new Response(JSON.stringify({ message: "O participante já foi retirado do estudo" }), { status: 409 }),
        );
      }
      listCalls += 1;
      // Depois da recusa, a lista salva já mostra a retirada feita por outro usuário.
      const list = listCalls === 1 ? [active] : [{ ...active, withdrawnAt: "2026-11-20T15:00:00Z" }];
      return Promise.resolve(new Response(JSON.stringify(list), { status: 200 }));
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    await user.click(within(row).getByRole("button", { name: /Registrar retirada de Maria/ }));
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Registrar retirada" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("O participante já foi retirado do estudo");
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
        : Promise.resolve(new Response(JSON.stringify([active]), { status: 200 })),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;

    await user.click(within(row).getByRole("button", { name: /Registrar retirada de Maria/ }));
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Registrar retirada" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(within(row).getByText("Ativo")).toBeInTheDocument();
  });

  it("PESQUISADOR vê a situação, mas não registra retirada", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify([active, alreadyWithdrawn]), { status: 200 })),
    );
    setup("PESQUISADOR");
    await screen.findByText("Maria Fictícia");
    expect(screen.getByText("Retirado")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Registrar retirada/ })).not.toBeInTheDocument();
  });
});
