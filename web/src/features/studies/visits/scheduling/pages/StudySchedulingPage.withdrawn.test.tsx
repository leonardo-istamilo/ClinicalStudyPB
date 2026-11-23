import { render, screen, within } from "@testing-library/react";
import { useEffect, useRef } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { useScheduling } from "../context/SchedulingContext";
import { SchedulingProvider } from "../context/SchedulingProvider";
import { StudySchedulingPage } from "./StudySchedulingPage";

vi.mock("../../../context/StudiesContext", () => ({
  useStudies: () => ({ studies: [{ id: "s1", title: "Estudo A" }], findStudyById: vi.fn() }),
}));
vi.mock("../../context/VisitsContext", () => ({
  useVisits: () => ({
    getVisits: () => [{ id: "v1", name: "Triagem", order: 1, day: 0 }],
    getState: () => ({ loading: false, error: null }),
    loadVisits: vi.fn().mockResolvedValue(undefined),
  }),
}));
vi.mock("../hooks/useSchedulableParticipants", () => ({
  useSchedulableParticipants: () => ({
    participants: [
      { id: "p1", candidateId: "c1", name: "Maria Fictícia", code: "CAND-001", includedAt: "2026-11-01T12:00:00Z", withdrawnAt: "2026-11-10T12:00:00Z" },
      { id: "p2", candidateId: "c2", name: "João Fictício", code: "CAND-002", includedAt: "2026-11-01T12:00:00Z", withdrawnAt: null },
    ],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

function Seed() {
  const { scheduleVisit } = useScheduling();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const base = { plannedVisitId: "v1", scheduledAt: "2099-01-10T12:00:00.000Z" };
    void scheduleVisit("s1", { includedParticipantId: "p1", ...base });
    void scheduleVisit("s1", { includedParticipantId: "p2", ...base });
  }, [scheduleVisit]);
  return null;
}

describe("StudySchedulingPage — participante retirado (RF16 / #3854)", () => {
  it("mostra como cancelada, sem ações, a visita agendada de quem foi retirado", async () => {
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
      <MemoryRouter initialEntries={["/studies/s1/scheduling"]}>
        <AuthContext.Provider value={auth}>
          <SchedulingProvider>
            <Seed />
            <Routes>
              <Route path="/studies/:studyId/scheduling" element={<StudySchedulingPage />} />
            </Routes>
          </SchedulingProvider>
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    const withdrawnRow = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(within(withdrawnRow).getByText("Cancelada")).toBeInTheDocument();
    expect(within(withdrawnRow).queryByRole("button")).not.toBeInTheDocument();

    // Quem continua ativo mantém a visita agendada e as ações.
    const activeRow = screen.getByText("João Fictício").closest("tr")!;
    expect(within(activeRow).getByText("Agendada")).toBeInTheDocument();
    expect(within(activeRow).getAllByRole("button")).toHaveLength(3);
  });
});
