import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../auth/context/AuthContext";
import { ReportsPage } from "./ReportsPage";

vi.mock("../../studies/context/StudiesContext", () => ({
  useStudies: () => ({
    studies: [
      {
        id: "s1",
        title: "Estudo A",
        objective: "Objetivo do estudo A.",
        responsible: { id: "r1", name: "Dra. Maria Souza" },
        startDate: "2026-03-01",
        endDate: "2027-03-01",
        participantLimit: 40,
        status: "RECRUTAMENTO",
      },
    ],
    findStudyById: vi.fn(),
  }),
}));

function setup(path = "/reports") {
  const auth = {
    user: { id: "u1", name: "Teste", email: "t@t.com", role: "COORDENADOR" as const },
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
    <MemoryRouter initialEntries={[path]}>
      <AuthContext.Provider value={auth}>
        <Routes>
          <Route path="/reports" element={<ReportsPage />} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

afterEach(() => vi.unstubAllGlobals());

describe("ReportsPage — sessão demonstrativa (RF22 / #4198)", () => {
  it("gera o relatório fictício sem chamar a API e avisa que os números são de demonstração", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = setup();

    await user.selectOptions(screen.getByRole("combobox", { name: /Estudo/ }), "s1");

    expect(await screen.findByRole("heading", { name: "Estudo A", level: 2 })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Recrutamento e inclusão" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Visitas por etapa do protocolo" })).toBeInTheDocument();
    expect(screen.getByText(/Sessão demonstrativa/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sem estudo escolhido, mostra a orientação e mantém a impressão desabilitada", () => {
    vi.stubGlobal("fetch", vi.fn());
    setup();
    expect(screen.getByText("Nenhum estudo selecionado.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Imprimir / salvar como PDF" })).toBeDisabled();
  });
});