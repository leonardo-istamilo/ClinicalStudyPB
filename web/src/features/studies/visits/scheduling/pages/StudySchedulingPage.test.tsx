import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useRef } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import type { AuthUser } from "../../../../auth/types";

type UserRole = AuthUser["role"];
import { SchedulingProvider } from "../context/SchedulingProvider";
import { useScheduling } from "../context/SchedulingContext";
import { StudySchedulingPage } from "./StudySchedulingPage";

vi.mock("../../../context/StudiesContext", () => ({
  useStudies: () => ({
    studies: [{ id: "s1", title: "Estudo A" }],
    findStudyById: vi.fn(),
  }),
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
      { id: "p1", candidateId: "c1", name: "Maria Fictícia", code: "CAND-001", includedAt: "2026-11-01T12:00:00.000Z" },
      { id: "p2", candidateId: "c2", name: "João Fictício", code: "CAND-002", includedAt: "2026-11-01T12:00:00.000Z" },
    ],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

function authFor(role: UserRole) {
  return {
    user: { id: "u1", name: "Teste", email: "t@t.com", role },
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
}

// Cria dois agendamentos de início (um por participante), sem passar pelo formulário.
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

function setup(role: UserRole) {
  render(
    <MemoryRouter initialEntries={["/studies/s1/scheduling"]}>
      <AuthContext.Provider value={authFor(role)}>
        <SchedulingProvider>
          <Seed />
          <Routes>
            <Route path="/studies/:studyId/scheduling" element={<StudySchedulingPage />} />
          </Routes>
        </SchedulingProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

describe("StudySchedulingPage — ações de situação (RF13 / #3863)", () => {
  it("COORDENADOR vê as três ações em cada visita agendada", async () => {
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(within(row).getByRole("button", { name: /Registrar realização/ })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /Registrar ausência/ })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /Cancelar visita/ })).toBeInTheDocument();
  });

  it("PESQUISADOR só consulta: sem coluna nem botões de ação", async () => {
    setup("PESQUISADOR");
    await screen.findByText("Maria Fictícia");
    expect(screen.queryByRole("columnheader", { name: "Ações" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Registrar realização/ })).not.toBeInTheDocument();
  });

  it("exige confirmação, atualiza a situação e mostra a mensagem de sucesso", async () => {
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    await user.click(within(row).getByRole("button", { name: /Registrar realização/ }));

    // Antes de confirmar, a visita continua agendada.
    expect(within(row).getByText("Agendada")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirmar realização" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/registrada como realizada/);
    expect(within(row).getByText("Realizada")).toBeInTheDocument();
    // Situação final: sem mais ações nessa linha; a outra continua com ações.
    expect(within(row).queryByRole("button")).not.toBeInTheDocument();
    expect(within(row).getByText("Situação final")).toBeInTheDocument();
    const other = screen.getByText("João Fictício").closest("tr")!;
    expect(within(other).getAllByRole("button")).toHaveLength(3);
  });

  it("voltar no diálogo não altera a situação", async () => {
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("João Fictício")).closest("tr")!;
    await user.click(within(row).getByRole("button", { name: /Cancelar visita/ }));
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(row).getByText("Agendada")).toBeInTheDocument();
  });

  it("diferencia as situações por texto e símbolo (ausente e cancelada)", async () => {
    const user = setup("COORDENADOR");
    const first = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    await user.click(within(first).getByRole("button", { name: /Registrar ausência/ }));
    await user.click(screen.getByRole("button", { name: "Confirmar ausência" }));
    expect(within(first).getByText("Ausente")).toBeInTheDocument();

    const second = screen.getByText("João Fictício").closest("tr")!;
    await user.click(within(second).getByRole("button", { name: /Cancelar visita/ }));
    await user.click(screen.getByRole("button", { name: "Cancelar visita" }));
    expect(within(second).getByText("Cancelada")).toBeInTheDocument();
  });
});
