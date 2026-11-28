import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../auth/context/AuthContext";
import type { AuthUser } from "../../../auth/types";
import { WithdrawalProvider } from "../context/WithdrawalProvider";
import { StudyParticipantsPage } from "./StudyParticipantsPage";

type UserRole = AuthUser["role"];

vi.mock("../../context/StudiesContext", () => ({
  useStudies: () => ({
    studies: [{ id: "s1", title: "Estudo A" }],
    findStudyById: vi.fn(),
  }),
}));
vi.mock("../../visits/scheduling/hooks/useSchedulableParticipants", () => ({
  useSchedulableParticipants: () => ({
    participants: [
      {
        id: "p1",
        candidateId: "c1",
        name: "Maria Fictícia",
        code: "CAND-001",
        includedAt: "2026-11-01T12:00:00.000Z",
      },
      {
        id: "p2",
        candidateId: "c2",
        name: "João Fictício",
        code: "CAND-002",
        includedAt: "2026-11-01T12:00:00.000Z",
      },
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

function setup(role: UserRole) {
  render(
    <MemoryRouter initialEntries={["/studies/s1/participants"]}>
      <AuthContext.Provider value={authFor(role)}>
        <WithdrawalProvider>
          <Routes>
            <Route
              path="/studies/:studyId/participants"
              element={<StudyParticipantsPage />}
            />
          </Routes>
        </WithdrawalProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

describe("StudyParticipantsPage — retirada (RF16 / #3853)", () => {
  it("COORDENADOR vê o botão de retirada em cada participante ativo", async () => {
    setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(
      within(row).getByRole("button", { name: /Registrar retirada de Maria/ }),
    ).toBeInTheDocument();
    expect(within(row).getByText("Ativo")).toBeInTheDocument();
  });

  it("PESQUISADOR só consulta: sem botão de retirada, mas com acesso ao histórico", async () => {
    setup("PESQUISADOR");
    await screen.findByText("Maria Fictícia");
    expect(
      screen.queryByRole("button", { name: /Registrar retirada/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Ver histórico de Maria Fictícia/ }),
    ).toBeInTheDocument();
  });

  it("exige confirmação explícita, registra a retirada e mostra o feedback", async () => {
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    await user.click(
      within(row).getByRole("button", { name: /Registrar retirada de Maria/ }),
    );

    const confirm = screen.getByRole("button", { name: "Registrar retirada" });
    expect(confirm).toBeDisabled();
    expect(within(row).getByText("Ativo")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox"));
    await user.click(confirm);

    expect(await screen.findByRole("status")).toHaveTextContent(
      /Retirada de Maria Fictícia registrada/,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(row).getByText("Retirado")).toBeInTheDocument();
    expect(within(row).queryByRole("button")).not.toBeInTheDocument();
    // O outro participante continua ativo e com o botão.
    const other = screen.getByText("João Fictício").closest("tr")!;
    expect(
      within(other).getByRole("button", { name: /Registrar retirada de João/ }),
    ).toBeInTheDocument();
  });

  it("Voltar não registra a retirada", async () => {
    const user = setup("COORDENADOR");
    const row = (await screen.findByText("João Fictício")).closest("tr")!;
    await user.click(
      within(row).getByRole("button", { name: /Registrar retirada de João/ }),
    );
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(row).getByText("Ativo")).toBeInTheDocument();
  });
});
