import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../auth/context/AuthContext";
import type { StudyIndicators } from "../types";
import { DashboardPage } from "./DashboardPage";

vi.mock("../../studies/context/StudiesContext", () => ({
  useStudies: () => ({ studies: [], findStudyById: vi.fn() }),
}));

const studyA = {
  id: "s1",
  title: "Estudo A",
  objective: "Objetivo do estudo A.",
  responsible: { id: "r1", name: "Dra. Maria Souza" },
  startDate: "2026-03-01",
  endDate: "2027-03-01",
  participantLimit: 40,
  status: "RECRUTAMENTO",
};
const studiesPage = (content: unknown[]) => ({
  content,
  page: 0,
  size: 100,
  totalElements: content.length,
  totalPages: 1,
});

const indicators: StudyIndicators = {
  studyId: "s1",
  generatedAt: "2026-12-10T15:30:00Z",
  candidates: { total: 10, byStatus: { CADASTRADO: 10 } },
  participants: { limit: 40, totalIncluded: 6, active: 5, withdrawn: 1, remainingSlots: 34, occupancyRate: 15 },
  visits: {
    total: 12, scheduled: 3, completed: 6, absent: 2, cancelled: 1, attendanceRate: 75,
    byStatus: { AGENDADA: 3, REALIZADA: 6, AUSENTE: 2, CANCELADA: 1 },
  },
};

const otherIndicators: StudyIndicators = {
  ...indicators,
  studyId: "s2",
  candidates: { total: 99, byStatus: { CADASTRADO: 99 } },
};

const emptyIndicators: StudyIndicators = {
  studyId: "s1",
  generatedAt: "2026-12-10T15:30:00Z",
  candidates: { total: 0, byStatus: { CADASTRADO: 0 } },
  participants: { limit: 40, totalIncluded: 0, active: 0, withdrawn: 0, remainingSlots: 40, occupancyRate: 0 },
  visits: {
    total: 0, scheduled: 0, completed: 0, absent: 0, cancelled: 0, attendanceRate: 0,
    byStatus: { AGENDADA: 0, REALIZADA: 0, AUSENTE: 0, CANCELADA: 0 },
  },
};

function setup(
  role: "ADMIN" | "COORDENADOR" | "PESQUISADOR" = "COORDENADOR",
  path = "/dashboard",
) {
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
    <MemoryRouter initialEntries={[path]}>
      <AuthContext.Provider value={auth}>
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/403" element={<p>Acesso negado</p>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status });
const isStudies = (input: RequestInfo | URL) => String(input).includes("/api/studies?");
const isIndicators = (input: RequestInfo | URL) => String(input).endsWith("/indicators");

function stubApi({
  studies = [studyA, { ...studyA, id: "s2", title: "Estudo B" }],
  studiesStatus = 200,
  body = indicators,
  indicatorsStatus = 200,
}: {
  studies?: unknown[];
  studiesStatus?: number;
  body?: StudyIndicators;
  indicatorsStatus?: number;
} = {}) {
  const fetchMock = vi.fn<typeof fetch>((input) => {
    if (isStudies(input))
      return Promise.resolve(json(studiesStatus === 200 ? studiesPage(studies) : {}, studiesStatus));
    if (isIndicators(input)) {
      const data = String(input).includes("/s2/") ? otherIndicators : body;
      return Promise.resolve(json(indicatorsStatus === 200 ? data : {}, indicatorsStatus));
    }
    return Promise.reject(new Error(`Unexpected request: ${String(input)}`));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const indicatorCalls = (mock: ReturnType<typeof stubApi>) =>
  mock.mock.calls.filter(([input]) => isIndicators(input));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("DashboardPage — sessão real (RF21 / #4193)", () => {
  it("selecionar um estudo mostra os indicadores devolvidos pela API", async () => {
    const fetchMock = stubApi();
    const user = setup();
    const select = await screen.findByRole("combobox", { name: /Estudo/ });
    await screen.findByRole("option", { name: "Estudo A" });
    await user.selectOptions(select, "s1");

    const candidates = await screen.findByRole("group", { name: "Candidatos cadastrados" });
    expect(within(candidates).getByText("10")).toBeInTheDocument();

    const included = screen.getByRole("group", { name: "Participantes incluídos" });
    expect(within(included).getByText("6")).toBeInTheDocument();
    expect(within(included).getByText("5 ativos · 1 retirado")).toBeInTheDocument();

    const completed = screen.getByRole("group", { name: "Visitas realizadas" });
    expect(within(completed).getByText("6")).toBeInTheDocument();
    expect(within(completed).getByText("Comparecimento: 75%")).toBeInTheDocument();

    const pending = screen.getByRole("group", { name: "Visitas pendentes" });
    expect(within(pending).getByText("3")).toBeInTheDocument();

    const occupancy = screen.getByRole("region", { name: "Ocupação das vagas" });
    expect(within(occupancy).getByText("6 de 40 vagas ocupadas")).toBeInTheDocument();
    expect(within(occupancy).getByText("15%")).toBeInTheDocument();
    expect(within(occupancy).getByText("Restam 34 vagas")).toBeInTheDocument();
    expect(within(occupancy).getByRole("progressbar", { name: "Ocupação das vagas" })).toHaveAttribute(
      "aria-valuenow",
      "15",
    );

    const visits = screen.getByRole("region", { name: "Visitas por situação" });
    expect(within(visits).getByText("Realizada").closest("li")).toHaveTextContent(/6 · 50%/);
    expect(within(visits).getByText("Agendada").closest("li")).toHaveTextContent(/3 · 25%/);
    expect(within(visits).getByText("Ausente").closest("li")).toHaveTextContent(/2 · 16,7%/);
    expect(within(visits).getByText("Cancelada").closest("li")).toHaveTextContent(/1 · 8,3%/);

    const byCandidate = screen.getByRole("region", { name: "Candidatos por situação" });
    expect(within(byCandidate).getByText("Cadastrado").closest("li")).toHaveTextContent(/10 · 100%/);

    const call = indicatorCalls(fetchMock)[0];
    expect(String(call[0])).toContain("/api/studies/s1/indicators");
    expect(call[1]!.headers).toMatchObject({ Authorization: "Bearer jwt" });
    expect(screen.queryByText(/Sessão demonstrativa/)).not.toBeInTheDocument();
  });

  it("abre direto no estudo da URL (indicadores recuperados após F5)", async () => {
    stubApi();
    setup("PESQUISADOR", "/dashboard?studyId=s1");
    expect(await screen.findByRole("group", { name: "Candidatos cadastrados" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Estudo/ })).toHaveValue("s1");
  });

  it("carrega a última página antes de validar o estudo da URL", async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => ({
      ...studyA, id: `primeiro-${index}`, title: `Estudo ${index}`,
    }));
    const fetchMock = vi.fn<typeof fetch>((input) => {
      if (String(input).includes("page=0&size=100")) {
        return Promise.resolve(json({ ...studiesPage(firstPage), totalPages: 2, totalElements: 101 }));
      }
      if (String(input).includes("page=1&size=100")) {
        return Promise.resolve(json({ ...studiesPage([studyA]), page: 1, totalPages: 2, totalElements: 101 }));
      }
      if (isIndicators(input)) return Promise.resolve(json(indicators));
      return Promise.reject(new Error(`Unexpected request: ${String(input)}`));
    });
    vi.stubGlobal("fetch", fetchMock);
    setup("COORDENADOR", "/dashboard?studyId=s1");

    expect(await screen.findByRole("group", { name: "Candidatos cadastrados" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Estudo/ })).toHaveValue("s1");
    expect(fetchMock.mock.calls.filter(([input]) => isStudies(input))).toHaveLength(2);
  });

  it("exibe lotação completa mesmo quando parte dos incluídos foi retirada", async () => {
    stubApi({ body: { ...indicators, participants: {
      limit: 6, totalIncluded: 6, active: 5, withdrawn: 1, remainingSlots: 0, occupancyRate: 100,
    } } });
    setup("COORDENADOR", "/dashboard?studyId=s1");

    const occupancy = await screen.findByRole("region", { name: "Ocupação das vagas" });
    expect(within(occupancy).getByText("6 de 6 vagas ocupadas")).toBeInTheDocument();
    expect(within(occupancy).getByText("100%")).toBeInTheDocument();
    expect(within(occupancy).getByText("Restam 0 vagas")).toBeInTheDocument();
  });

  it("trocar de estudo consulta os indicadores do novo estudo", async () => {
    const fetchMock = stubApi();
    const user = setup("COORDENADOR", "/dashboard?studyId=s1");
    const first = await screen.findByRole("group", { name: "Candidatos cadastrados" });
    expect(within(first).getByText("10")).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: /Estudo/ }), "s2");

    await waitFor(() =>
      expect(
        within(screen.getByRole("group", { name: "Candidatos cadastrados" })).getByText("99"),
      ).toBeInTheDocument(),
    );
    expect(indicatorCalls(fetchMock).some(([input]) => String(input).includes("/api/studies/s2/indicators"))).toBe(
      true,
    );
  });

  it("Atualizar dados consulta a API novamente", async () => {
    const fetchMock = stubApi();
    const user = setup("COORDENADOR", "/dashboard?studyId=s1");
    await screen.findByRole("group", { name: "Candidatos cadastrados" });
    expect(indicatorCalls(fetchMock)).toHaveLength(1);

    const button = screen.getByRole("button", { name: "Atualizar dados" });
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);

    await waitFor(() => expect(indicatorCalls(fetchMock)).toHaveLength(2));
    expect(await screen.findByRole("group", { name: "Candidatos cadastrados" })).toBeInTheDocument();
  });

  it("sem estudo selecionado, não consulta os indicadores e desabilita a atualização", async () => {
    const fetchMock = stubApi();
    setup();
    expect(await screen.findByText("Nenhum estudo selecionado.")).toBeInTheDocument();
    expect(indicatorCalls(fetchMock)).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Atualizar dados" })).toBeDisabled();
  });

  it("totais em zero mostram o estado de ausência de dados, sem cartões", async () => {
    stubApi({ body: emptyIndicators });
    setup("COORDENADOR", "/dashboard?studyId=s1");
    expect(
      await screen.findByText(/ainda não tem candidatos, participantes incluídos nem visitas/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Candidatos cadastrados" })).not.toBeInTheDocument();
  });

  it("falha na consulta não vira ausência de dados e permite tentar novamente", async () => {
    let calls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>((input) => {
        if (isStudies(input)) return Promise.resolve(json(studiesPage([studyA])));
        if (isIndicators(input)) return Promise.resolve(++calls === 1 ? json({}, 500) : json(indicators));
        return Promise.reject(new Error(`Unexpected request: ${String(input)}`));
      }),
    );
    const user = setup("COORDENADOR", "/dashboard?studyId=s1");

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText(/ainda não tem candidatos/)).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Candidatos cadastrados" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByRole("group", { name: "Candidatos cadastrados" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("falha ao listar os estudos mostra erro, não 'nenhum estudo'", async () => {
    stubApi({ studiesStatus: 500 });
    setup();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Nenhum estudo selecionado.")).not.toBeInTheDocument();
    expect(screen.queryByText("Nenhum estudo disponível.")).not.toBeInTheDocument();
  });

  it("sem estudos autorizados, informa que não há estudo disponível", async () => {
    stubApi({ studies: [] });
    setup();
    expect(await screen.findByText("Nenhum estudo disponível.")).toBeInTheDocument();
  });

  it("estudo da URL fora da lista de autorizados não consulta os indicadores", async () => {
    const fetchMock = stubApi();
    setup("COORDENADOR", "/dashboard?studyId=outro");
    expect(await screen.findByText("Estudo não encontrado ou sem acesso.")).toBeInTheDocument();
    expect(indicatorCalls(fetchMock)).toHaveLength(0);
  });

  it("403 do backend (sem vínculo com o estudo) redireciona para acesso negado", async () => {
    stubApi({ indicatorsStatus: 403 });
    setup("COORDENADOR", "/dashboard?studyId=s1");
    expect(await screen.findByText("Acesso negado")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Candidatos cadastrados" })).not.toBeInTheDocument();
  });

  it("ADMIN também consulta os indicadores (o controller aceita o perfil)", async () => {
    stubApi();
    setup("ADMIN", "/dashboard?studyId=s1");
    expect(await screen.findByRole("group", { name: "Candidatos cadastrados" })).toBeInTheDocument();
  });
});
