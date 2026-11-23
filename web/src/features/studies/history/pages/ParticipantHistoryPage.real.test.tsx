import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../../auth/context/AuthContext";
import { ProtectedRoute } from "../../../auth/components/ProtectedRoute";
import { routePermissions } from "../../../auth/access";
import type { UserRole } from "../../../users/types";
import { ParticipantHistoryPage } from "./ParticipantHistoryPage";
import type { ParticipantHistoryResponse } from "../types";

const fixtures = vi.hoisted(() => ({ load: vi.fn(), logout: vi.fn(), reload: vi.fn() }));
vi.mock("../../context/StudiesContext", () => ({ useStudies: () => ({
  studies: [{ id: "s1", title: "Estudo Alfa" }, { id: "s2", title: "Estudo Beta" }], findStudyById: fixtures.load,
}) }));
vi.mock("../../visits/context/VisitsContext", () => ({ useVisits: () => ({
  getVisits: () => [], loadVisits: fixtures.load,
}) }));
vi.mock("../../visits/scheduling/context/SchedulingContext", () => ({ useScheduling: () => ({
  getScheduledVisits: () => [], loadScheduledVisits: fixtures.load,
}) }));
vi.mock("../../visits/results/context/ResultsContext", () => ({ useResults: () => ({ getResults: () => [] }) }));
vi.mock("../../visits/scheduling/hooks/useSchedulableParticipants", () => ({
  useSchedulableParticipants: (studyId: string) => ({
    participants: (studyId === "s1" ? ["p1", "p2"] : ["p3"]).map((id) => ({
      id, candidateId: `c-${id}`, name: `Pessoa fictícia ${id}`, code: `QA-${id}`, includedAt: "2026-11-01T12:00:00Z",
    })), loading: false, error: null, reload: fixtures.reload,
  }),
}));

function history(participantId = "p1", studyId = "s1"): ParticipantHistoryResponse {
  return { participantId, studyId, visits: [
    { scheduledVisitId: "sv2", plannedVisitId: "v2", plannedVisitName: `Seguimento ${participantId}`,
      scheduledAt: "2030-02-10T10:00:00Z", status: "AUSENTE", results: [] },
    { scheduledVisitId: "sv1", plannedVisitId: "v1", plannedVisitName: `Triagem ${participantId}`,
      scheduledAt: "2030-01-10T10:00:00Z", status: "REALIZADA", results: [
        { id: "r2", scheduledVisitId: "sv1", plannedVisitId: "v1", visitActivityId: "a2", activityName: "Peso fictício",
          resultValue: `Recente ${participantId}`, notes: "Observação fictícia", recordedAt: "2030-01-10T12:00:00Z" },
        { id: "r1", scheduledVisitId: "sv1", plannedVisitId: "v1", visitActivityId: "a1", activityName: "Pressão fictícia",
          resultValue: `Antigo ${participantId}`, notes: "", recordedAt: "2030-01-10T11:00:00Z" },
      ] },
  ] };
}
function setup(role: UserRole = "PESQUISADOR", authenticated = true) {
  return render(<MemoryRouter initialEntries={["/studies/s1/participants/p1/history"]}>
    <AuthContext.Provider value={{ user: { id: "u1", name: "QA", email: "qa@example.test", role },
      status: authenticated ? "authenticated" : "anonymous", token: authenticated ? "jwt-qa" : null,
      isAuthenticated: authenticated, isDemo: false, isLoading: false,
      login: vi.fn(), startDemoSession: vi.fn(), clearDemoSession: vi.fn(), logout: fixtures.logout }}>
      <Link to="/studies/s1/participants/p2/history">Trocar participante QA</Link>
      <Link to="/studies/s2/participants/p3/history">Trocar estudo QA</Link>
      <Link to="/studies/s2/participants/p1/history">Participante fora do estudo QA</Link>
      <Routes>
        <Route path="/studies/:studyId/participants/:participantId/history" element={
          <ProtectedRoute allowedRoles={routePermissions.historyRead}><ParticipantHistoryPage /></ProtectedRoute>
        } />
        <Route path="/403" element={<p>Acesso negado QA</p>} />
        <Route path="/login" element={<p>Login QA</p>} />
      </Routes>
    </AuthContext.Provider>
  </MemoryRouter>);
}
beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("RF15 — página, hook e cliente HTTP reais (fetch simulado)", () => {
  it("apresenta visitas e avaliações em cronologia, status, observações e filtros", async () => {
    const fetchMock = vi.fn<typeof fetch>(() => Promise.resolve(Response.json(history())));
    vi.stubGlobal("fetch", fetchMock);
    setup();
    await screen.findByText("Antigo p1");
    expect(screen.getAllByRole("heading", { level: 3 }).map((item) => item.textContent))
      .toEqual(["Triagem p1", "Seguimento p1"]);
    const triage = screen.getByText("Triagem p1").closest("article")!;
    expect(within(triage).getAllByRole("listitem").map((item) => item.textContent))
      .toEqual([expect.stringContaining("Antigo p1"), expect.stringContaining("Recente p1")]);
    expect(triage).toHaveTextContent("Observação fictícia");
    expect(screen.getByText("O participante não compareceu a esta visita.")).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0][0])).toContain("/api/studies/s1/included-participants/p1/history");
    expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({ Authorization: "Bearer jwt-qa" });
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText("Situação"), "REALIZADA");
    expect(screen.queryByText("Seguimento p1")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Buscar"), "inexistente");
    expect(screen.getByText("Nenhuma visita corresponde aos filtros aplicados.")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Limpar filtros" })[0]);
    expect(screen.getByText("Seguimento p1")).toBeInTheDocument();
  });

  it("oculta dados anteriores ao trocar participante e estudo enquanto aguarda nova resposta", async () => {
    let resolveNext!: (value: Response) => void;
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json(history()))
      .mockImplementationOnce(() => new Promise((resolve) => { resolveNext = resolve; }))
      .mockResolvedValueOnce(Response.json(history("p3", "s2")));
    vi.stubGlobal("fetch", fetchMock);
    setup();
    await screen.findByText("Antigo p1");
    await userEvent.click(screen.getByRole("link", { name: "Trocar participante QA" }));
    expect(screen.queryByText("Antigo p1")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Carregando histórico");
    await act(async () => resolveNext(Response.json(history("p2"))));
    expect(await screen.findByText("Antigo p2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: "Trocar estudo QA" }));
    expect(await screen.findByText("Antigo p3")).toBeInTheDocument();
    expect(screen.queryByText("Antigo p2")).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
      expect.stringContaining("/studies/s1/included-participants/p1/history"),
      expect.stringContaining("/studies/s1/included-participants/p2/history"),
      expect.stringContaining("/studies/s2/included-participants/p3/history"),
    ]);
  });

  it("ignora resposta atrasada do participante anterior após navegação", async () => {
    let resolveOld!: (value: Response) => void;
    const fetchMock = vi.fn<typeof fetch>()
      .mockImplementationOnce(() => new Promise((resolve) => { resolveOld = resolve; }))
      .mockResolvedValueOnce(Response.json(history("p2")));
    vi.stubGlobal("fetch", fetchMock);
    setup();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    await userEvent.click(screen.getByRole("link", { name: "Trocar participante QA" }));
    await screen.findByText("Antigo p2");
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    await act(async () => resolveOld(Response.json(history("p1"))));
    expect(screen.queryByText("Antigo p1")).not.toBeInTheDocument();
    expect(screen.getByText("Antigo p2")).toBeInTheDocument();
  });

  it("não consulta nem exibe histórico quando participante não pertence ao estudo selecionado", async () => {
    const fetchMock = vi.fn<typeof fetch>(() => Promise.resolve(Response.json(history())));
    vi.stubGlobal("fetch", fetchMock);
    setup();
    await screen.findByText("Antigo p1");
    await userEvent.click(screen.getByRole("link", { name: "Participante fora do estudo QA" }));
    expect(await screen.findByText("Participante não encontrado neste estudo.")).toBeInTheDocument();
    expect(screen.queryByText("Antigo p1")).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("distingue ausência de visitas de falha na consulta e permite tentar novamente", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ message: "Falha QA" }, { status: 500 }))
      .mockResolvedValueOnce(Response.json({ participantId: "p1", studyId: "s1", visits: [] }));
    vi.stubGlobal("fetch", fetchMock);
    setup();
    expect(await screen.findByRole("alert")).toHaveTextContent("O servidor apresentou um problema");
    expect(screen.queryByText("Nenhuma visita agendada para este participante.")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Nenhuma visita agendada para este participante.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fixtures.reload).toHaveBeenCalledTimes(1);
  });

  it.each([401, 403])("recusa HTTP %s sem exibir registros", async (status) => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(Response.json({ message: "Recusado" }, { status }))));
    setup();
    expect(await screen.findByText(status === 401 ? "Login QA" : "Acesso negado QA")).toBeInTheDocument();
    expect(screen.queryByText("Antigo p1")).not.toBeInTheDocument();
    expect(fixtures.logout).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
  });

  it.each(["ADMIN", "PARTICIPANTE"] as const)("rota bloqueia perfil %s antes de consultar histórico", async (role) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    setup(role);
    expect(await screen.findByText("Acesso negado QA")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rota exige sessão antes de consultar histórico", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    setup("PESQUISADOR", false);
    expect(await screen.findByText("Login QA")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("coordenador acessa apresentação do histórico", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(Response.json(history()))));
    setup("COORDENADOR");
    expect(await screen.findByText("Antigo p1")).toBeInTheDocument();
  });
});
