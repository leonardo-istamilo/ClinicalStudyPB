import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../auth/context/AuthContext";
import type { StudyRecruitmentReport } from "../types";
import { ReportsPage } from "./ReportsPage";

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

const report: StudyRecruitmentReport = {
  studyId: "s1",
  generatedAt: "2026-12-10T15:30:00Z",
  recruitment: {
    candidates: 10,
    eligible: 6,
    ineligible: 3,
    pendingEligibility: 1,
    consented: 5,
    included: 4,
    withdrawn: 1,
    activeParticipants: 3,
  },
  followUp: {
    plannedVisits: 2,
    scheduledVisits: 8,
    completedVisits: 5,
    absentVisits: 1,
    cancelledVisits: 1,
    pendingVisits: 1,
  },
  visitsByProtocol: [
    { plannedVisitId: "pv-1", visitName: "Triagem", visitOrder: 1, scheduled: 4, completed: 3, absent: 0, cancelled: 1, pending: 0 },
    { plannedVisitId: "pv-2", visitName: "Semana 2", visitOrder: 2, scheduled: 4, completed: 2, absent: 1, cancelled: 0, pending: 1 },
  ],
  visitsByStatus: { AGENDADA: 1, REALIZADA: 5, AUSENTE: 1, CANCELADA: 1 },
};

const emptyReport: StudyRecruitmentReport = {
  studyId: "s1",
  generatedAt: "2026-12-10T15:30:00Z",
  recruitment: { candidates: 0, eligible: 0, ineligible: 0, pendingEligibility: 0, consented: 0, included: 0, withdrawn: 0, activeParticipants: 0 },
  followUp: { plannedVisits: 0, scheduledVisits: 0, completedVisits: 0, absentVisits: 0, cancelledVisits: 0, pendingVisits: 0 },
  visitsByProtocol: [],
  visitsByStatus: { AGENDADA: 0, REALIZADA: 0, AUSENTE: 0, CANCELADA: 0 },
};

function setup(
  role: "ADMIN" | "COORDENADOR" | "PESQUISADOR" = "COORDENADOR",
  path = "/reports",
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
          <Route path="/reports" element={<ReportsPage />} />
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
const isReport = (input: RequestInfo | URL) =>
  String(input).endsWith("/reports/recruitment-follow-up");

function stubApi({
  studies = [studyA, { ...studyA, id: "s2", title: "Estudo B" }],
  studiesStatus = 200,
  reportBody = report,
  reportStatus = 200,
}: {
  studies?: unknown[];
  studiesStatus?: number;
  reportBody?: StudyRecruitmentReport;
  reportStatus?: number;
} = {}) {
  const fetchMock = vi.fn<typeof fetch>((input) => {
    if (isStudies(input))
      return Promise.resolve(json(studiesStatus === 200 ? studiesPage(studies) : {}, studiesStatus));
    if (isReport(input))
      return Promise.resolve(json(reportStatus === 200 ? reportBody : {}, reportStatus));
    return Promise.reject(new Error(`Unexpected request: ${String(input)}`));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const reportCalls = (mock: ReturnType<typeof stubApi>) =>
  mock.mock.calls.filter(([input]) => isReport(input));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ReportsPage — sessão real (RF22 / #4200)", () => {
  it("selecionar um estudo gera o relatório com os dados persistidos devolvidos pela API", async () => {
    const fetchMock = stubApi();
    const user = setup();
    const select = await screen.findByRole("combobox", { name: /Estudo/ });
    await screen.findByRole("option", { name: "Estudo A" });
    await user.selectOptions(select, "s1");

    expect(await screen.findByRole("heading", { name: "Estudo A", level: 2 })).toBeInTheDocument();
    expect(screen.getByText("Dra. Maria Souza")).toBeInTheDocument();

    const recruitment = screen.getByRole("region", { name: "Recrutamento e inclusão" });
    const eligible = within(recruitment).getByRole("row", { name: /^Elegíveis/ });
    expect(within(eligible).getByText("6")).toBeInTheDocument();
    expect(within(eligible).getByText("60%")).toBeInTheDocument();
    const included = within(recruitment).getByRole("row", { name: /^Incluídos no estudo/ });
    expect(within(included).getByText("4")).toBeInTheDocument();
    expect(within(included).getByText("40%")).toBeInTheDocument();

    const followUp = screen.getByRole("region", { name: "Acompanhamento e visitas" });
    const completed = within(followUp).getByRole("row", { name: /^Realizadas/ });
    expect(within(completed).getByText("5")).toBeInTheDocument();
    expect(within(completed).getByText("62,5%")).toBeInTheDocument();

    const protocol = screen.getByRole("region", { name: "Visitas por etapa do protocolo" });
    const triage = within(protocol).getByRole("row", { name: /Triagem/ });
    expect(within(triage).getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
      "1", "4", "3", "0", "1", "0",
    ]);
    const total = within(protocol).getByRole("row", { name: /^Total/ });
    expect(within(total).getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
      "", "8", "5", "1", "1", "1",
    ]);

    const participation = screen.getByRole("region", { name: "Participação e retiradas" });
    const withdrawn = within(participation).getByRole("row", { name: /^Retiradas registradas/ });
    expect(within(withdrawn).getByText("1")).toBeInTheDocument();
    expect(within(withdrawn).getByText("25%")).toBeInTheDocument();

    const call = reportCalls(fetchMock)[0];
    expect(String(call[0])).toContain("/api/studies/s1/reports/recruitment-follow-up");
    expect(call[1]!.headers).toMatchObject({ Authorization: "Bearer jwt" });
    expect(screen.queryByText(/Sessão demonstrativa/)).not.toBeInTheDocument();
  });

  it("abre direto no estudo da URL (relatório recuperado após F5)", async () => {
    stubApi();
    setup("PESQUISADOR", "/reports?studyId=s1");
    expect(await screen.findByRole("heading", { name: "Estudo A", level: 2 })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Estudo/ })).toHaveValue("s1");
    expect(screen.getByRole("region", { name: "Recrutamento e inclusão" })).toBeInTheDocument();
  });

  it("sem estudo selecionado, não consulta o relatório e desabilita a impressão", async () => {
    const fetchMock = stubApi();
    setup();
    expect(await screen.findByText("Nenhum estudo selecionado.")).toBeInTheDocument();
    expect(reportCalls(fetchMock)).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Imprimir / salvar como PDF" })).toBeDisabled();
  });

  it("imprimir usa a impressão do navegador depois que o relatório carrega", async () => {
    stubApi();
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    const user = setup("COORDENADOR", "/reports?studyId=s1");
    await screen.findByRole("heading", { name: "Estudo A", level: 2 });
    const button = screen.getByRole("button", { name: "Imprimir / salvar como PDF" });
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);
    expect(print).toHaveBeenCalledTimes(1);
  });

  it("relatório com zeros mostra o estado de ausência de registros, sem tabelas", async () => {
    stubApi({ reportBody: emptyReport });
    setup("COORDENADOR", "/reports?studyId=s1");
    expect(
      await screen.findByText(/ainda não tem registros de recrutamento nem de acompanhamento/),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Estudo A", level: 2 })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Recrutamento e inclusão" })).not.toBeInTheDocument();
  });

  it("falha na consulta não vira ausência de registros e permite tentar novamente", async () => {
    let calls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>((input) => {
        if (isStudies(input)) return Promise.resolve(json(studiesPage([studyA])));
        if (isReport(input)) return Promise.resolve(++calls === 1 ? json({}, 500) : json(report));
        return Promise.reject(new Error(`Unexpected request: ${String(input)}`));
      }),
    );
    const user = setup("COORDENADOR", "/reports?studyId=s1");

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText(/ainda não tem registros/)).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Recrutamento e inclusão" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Imprimir / salvar como PDF" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByRole("region", { name: "Recrutamento e inclusão" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("falha ao listar os estudos mostra erro, não 'nenhum estudo'", async () => {
    stubApi({ studiesStatus: 500 });
    setup();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Nenhum estudo selecionado.")).not.toBeInTheDocument();
    expect(screen.queryByText("Nenhum estudo disponível.")).not.toBeInTheDocument();
  });

  it("permite repetir a paginação se a segunda página falhar", async () => {
    let secondPageCalls = 0;
    const fetchMock = vi.fn<typeof fetch>((input) => {
      if (String(input).includes("page=0&size=100")) {
        return Promise.resolve(json({ ...studiesPage([{ ...studyA, id: "s2", title: "Estudo B" }]), totalPages: 2 }));
      }
      if (String(input).includes("page=1&size=100")) {
        return Promise.resolve(++secondPageCalls === 1 ? json({}, 500)
          : json({ ...studiesPage([studyA]), page: 1, totalPages: 2 }));
      }
      if (isReport(input)) return Promise.resolve(json(report));
      return Promise.reject(new Error(`Unexpected request: ${String(input)}`));
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = setup("COORDENADOR", "/reports?studyId=s1");

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(reportCalls(fetchMock)).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByRole("region", { name: "Recrutamento e inclusão" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Estudo/ })).toHaveValue("s1");
    expect(secondPageCalls).toBe(2);
  });

  it("sem estudos autorizados, informa que não há estudo disponível", async () => {
    stubApi({ studies: [] });
    setup();
    expect(await screen.findByText("Nenhum estudo disponível.")).toBeInTheDocument();
  });

  it("estudo da URL fora da lista de autorizados não consulta o relatório", async () => {
    const fetchMock = stubApi();
    setup("COORDENADOR", "/reports?studyId=outro");
    expect(await screen.findByText("Estudo não encontrado ou sem acesso.")).toBeInTheDocument();
    expect(reportCalls(fetchMock)).toHaveLength(0);
  });

  it("403 do backend no relatório redireciona para acesso negado", async () => {
    stubApi({ reportStatus: 403 });
    setup("COORDENADOR", "/reports?studyId=s1");
    expect(await screen.findByText("Acesso negado")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Recrutamento e inclusão" })).not.toBeInTheDocument();
  });

  it("ADMIN também gera o relatório (o controller aceita o perfil)", async () => {
    stubApi();
    setup("ADMIN", "/reports?studyId=s1");
    expect(await screen.findByRole("region", { name: "Recrutamento e inclusão" })).toBeInTheDocument();
  });
});
