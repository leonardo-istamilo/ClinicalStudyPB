import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { ResultsProvider } from "../context/ResultsProvider";
import { ResultFormPage } from "./ResultFormPage";
import { StudyResultsPage } from "./StudyResultsPage";
import type { VisitEvaluationResult } from "../types";

const fixtures = vi.hoisted(() => ({
  load: vi.fn().mockResolvedValue(undefined),
  logout: vi.fn(),
  visits: [{ id: "sv1", studyId: "s1", plannedVisitId: "v1", plannedVisitName: "Triagem",
    participantName: "Ana Fictícia", scheduledAt: "2030-01-10T10:00:00Z", status: "REALIZADA" }],
}));
vi.mock("../../../context/StudiesContext", () => ({ useStudies: () => ({
  studies: [{ id: "s1", title: "Estudo QA" }], findStudyById: fixtures.load,
}) }));
vi.mock("../../context/VisitsContext", () => ({ useVisits: () => ({
  getVisits: () => [{ id: "v1", activities: [
    { id: "a1", name: "Pressão fictícia", order: 1 },
    { id: "a2", name: "Peso fictício", order: 2 },
  ] }], getState: () => ({ loading: false, error: null }), loadVisits: fixtures.load,
}) }));
vi.mock("../../scheduling/context/SchedulingContext", () => ({ useScheduling: () => ({
  getState: () => ({ loading: false, error: null }), loadScheduledVisits: fixtures.load,
}) }));
vi.mock("../hooks/useRealizedVisits", () => ({ useRealizedVisits: () => ({
  options: fixtures.visits, loading: false, error: null, reload: fixtures.load,
}) }));

const result: VisitEvaluationResult = {
  id: "r1", scheduledVisitId: "sv1", visitActivityId: "a1", plannedVisitId: "v1",
  activityName: "Pressão fictícia", resultValue: "120/80 fictício", notes: "Sem intercorrências",
  recordedAt: "2030-01-10T12:00:00Z",
};
function setup(path = "/studies/s1/results/new?scheduledVisitId=sv1", role: "PESQUISADOR" | "COORDENADOR" = "PESQUISADOR") {
  return render(<MemoryRouter initialEntries={[path]}>
    <AuthContext.Provider value={{ user: { id: "u1", name: "QA", email: "qa@example.test", role },
      status: "authenticated", token: "jwt-qa", isAuthenticated: true, isDemo: false, isLoading: false,
      login: vi.fn(), startDemoSession: vi.fn(), clearDemoSession: vi.fn(), logout: fixtures.logout }}>
      <ResultsProvider><Routes>
        <Route path="/studies/:studyId/results/new" element={<ResultFormPage />} />
        <Route path="/studies/:studyId/results" element={<StudyResultsPage />} />
        <Route path="/403" element={<p>Acesso negado QA</p>} />
        <Route path="/login" element={<p>Login QA</p>} />
      </Routes></ResultsProvider>
    </AuthContext.Provider>
  </MemoryRouter>);
}
async function fill() {
  const user = userEvent.setup();
  await waitFor(() => expect(screen.getByLabelText(/^Atividade/)).toBeEnabled());
  await user.selectOptions(screen.getByLabelText(/^Atividade/), "a1");
  await user.type(screen.getByLabelText(/^Resultado/), " 120/80 fictício ");
  await user.type(screen.getByLabelText(/^Observações/), " Sem intercorrências ");
  await user.click(screen.getByRole("button", { name: "Registrar resultado" }));
  return user;
}
beforeEach(() => {
  fixtures.logout.mockClear();
  vi.stubGlobal("scrollTo", vi.fn());
});
afterEach(() => vi.unstubAllGlobals());

describe("RF14 — formulário, provider e cliente HTTP reais (fetch simulado)", () => {
  it("envia contrato autenticado, apresenta sucesso e consulta novamente após remontar", async () => {
    let saved: VisitEvaluationResult[] = [];
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      if (init?.method === "POST") { saved = [result]; return Promise.resolve(Response.json(result, { status: 201 })); }
      return Promise.resolve(Response.json(saved));
    });
    vi.stubGlobal("fetch", fetchMock);
    const view = setup();
    await fill();
    expect(await screen.findByText(/registrado com sucesso/)).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(String(post[0])).toContain("/api/studies/s1/scheduled-visits/sv1/results");
    expect(post[1]?.headers).toMatchObject({ Authorization: "Bearer jwt-qa" });
    expect(JSON.parse(String(post[1]?.body))).toEqual({ visitActivityId: "a1", resultValue: "120/80 fictício", notes: "Sem intercorrências" });
    view.unmount();
    setup("/studies/s1/results?scheduledVisitId=sv1");
    expect(await screen.findByText("120/80 fictício")).toBeInTheDocument();
    expect(screen.getByText("Sem intercorrências")).toBeInTheDocument();
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "GET")).toHaveLength(2);
  });

  it("valida campos obrigatórios sem enviar POST", async () => {
    const fetchMock = vi.fn<typeof fetch>(() => Promise.resolve(Response.json([])));
    vi.stubGlobal("fetch", fetchMock);
    setup();
    await waitFor(() => expect(screen.getByRole("button", { name: "Registrar resultado" })).toBeEnabled());
    await userEvent.click(screen.getByRole("button", { name: "Registrar resultado" }));
    expect(await screen.findByText("Verifique as informações do formulário.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Atividade/)).toHaveFocus();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });

  it("desabilita atividade já registrada e mantém outra disponível", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(Response.json([result]))));
    setup();
    expect(await screen.findByRole("option", { name: /Pressão fictícia.*já registrado/ })).toBeDisabled();
    expect(screen.getByRole("option", { name: "Peso fictício" })).toBeEnabled();
  });

  it.each([409, 422, 500])("exibe erro HTTP %s sem anunciar sucesso e libera nova tentativa", async (status) => {
    vi.stubGlobal("fetch", vi.fn((_url: string, init?: RequestInit) => Promise.resolve(
      init?.method === "POST" ? Response.json({ message: "Registro recusado QA" }, { status }) : Response.json([]),
    )));
    setup();
    await fill();
    expect(await screen.findByText(status === 500
      ? "O servidor apresentou um problema. Tente novamente mais tarde."
      : "Registro recusado QA")).toBeInTheDocument();
    expect(screen.queryByText(/registrado com sucesso/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Registrar resultado" })).toBeEnabled();
  });

  it.each([401, 403])("trata recusa HTTP %s na consulta", async (status) => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(Response.json({ message: "Recusado" }, { status }))));
    setup("/studies/s1/results?scheduledVisitId=sv1");
    expect(await screen.findByText(status === 401 ? "Login QA" : "Acesso negado QA")).toBeInTheDocument();
    expect(fixtures.logout).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
  });

  it("coordenador consulta resultados sem ação de registro", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(Response.json([result]))));
    setup("/studies/s1/results?scheduledVisitId=sv1", "COORDENADOR");
    expect(await screen.findByText("120/80 fictício")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Registrar resultado/ })).not.toBeInTheDocument();
  });
});
