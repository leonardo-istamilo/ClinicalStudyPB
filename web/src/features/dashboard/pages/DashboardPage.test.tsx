import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../auth/context/AuthContext";
import { DashboardPage } from "./DashboardPage";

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

function setup(path = "/dashboard") {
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
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

afterEach(() => vi.unstubAllGlobals());

describe("DashboardPage — sessão demonstrativa (RF21 / #4192)", () => {
  it("mostra os indicadores fictícios sem chamar a API e avisa que são de demonstração", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = setup();

    await user.selectOptions(screen.getByRole("combobox", { name: /Estudo/ }), "s1");

    expect(await screen.findByRole("group", { name: "Candidatos cadastrados" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Visitas realizadas" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Ocupação das vagas" })).toBeInTheDocument();
    expect(screen.getByText(/Sessão demonstrativa/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sem estudo escolhido, mostra a orientação e mantém a atualização desabilitada", () => {
    vi.stubGlobal("fetch", vi.fn());
    setup();
    expect(screen.getByText("Nenhum estudo selecionado.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atualizar dados" })).toBeDisabled();
  });
});