import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { SchedulingProvider } from "../context/SchedulingProvider";
import { SchedulingFormPage } from "./SchedulingFormPage";

const participantsMock = vi.hoisted(() => ({ list: [] as unknown[] }));

vi.mock("../../../context/StudiesContext", () => ({
  useStudies: () => ({ studies: [{ id: "s1", title: "Estudo A" }], findStudyById: vi.fn() }),
}));
vi.mock("../../context/VisitsContext", () => ({
  useVisits: () => ({
    getVisits: () => [
      { id: "v1", studyId: "s1", name: "Triagem", order: 1, day: 0, description: "", windowBeforeDays: 0, windowAfterDays: 0, activities: [] },
    ],
    getState: () => ({ loading: false, error: null }),
    loadVisits: vi.fn().mockResolvedValue(undefined),
  }),
}));
vi.mock("../hooks/useSchedulableParticipants", () => ({
  useSchedulableParticipants: () => ({
    participants: participantsMock.list,
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

const maria = { id: "p1", candidateId: "c1", name: "Maria Fictícia", code: "CAND-001", includedAt: "2026-11-01T12:00:00Z", withdrawnAt: "2026-11-10T12:00:00Z" };
const joao = { id: "p2", candidateId: "c2", name: "João Fictício", code: "CAND-002", includedAt: "2026-11-01T12:00:00Z", withdrawnAt: null };

function setup() {
  const auth = {
    user: { id: "u1", name: "Coord", email: "c@c.com", role: "COORDENADOR" as const },
    status: "authenticated" as const,
    token: null,
    isAuthenticated: true,
    isDemo: true,
    isLoading: false,
    login: vi.fn(),
    startDemoSession: vi.fn(),
    clearDemoSession: vi.fn(),
    logout: vi.fn(),
  };
  render(
    <MemoryRouter initialEntries={["/studies/s1/scheduling/new"]}>
      <AuthContext.Provider value={auth}>
        <SchedulingProvider>
          <Routes>
            <Route path="/studies/:studyId/scheduling/new" element={<SchedulingFormPage />} />
          </Routes>
        </SchedulingProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

describe("SchedulingFormPage — participante retirado (RF16 / #3854)", () => {
  it("não oferece participante retirado para novo agendamento", async () => {
    participantsMock.list = [maria, joao];
    setup();
    const select = await screen.findByLabelText(/Participante/);
    expect(within(select).getByRole("option", { name: /João Fictício/ })).toBeInTheDocument();
    expect(within(select).queryByRole("option", { name: /Maria Fictícia/ })).not.toBeInTheDocument();
  });

  it("avisa quando todos os participantes foram retirados, sem mostrar o formulário", async () => {
    participantsMock.list = [maria];
    setup();
    expect(await screen.findByText("Todos os participantes deste estudo foram retirados.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver participantes" })).toHaveAttribute(
      "href",
      "/studies/s1/participants",
    );
    expect(screen.queryByRole("button", { name: "Agendar visita" })).not.toBeInTheDocument();
  });
});
