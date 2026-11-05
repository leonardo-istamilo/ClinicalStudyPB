import { useEffect } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandidatesProvider } from "../context/CandidatesProvider";
import { useCandidates } from "../context/CandidatesContext";
import { CandidatesPage } from "./CandidatesPage";

const auth = vi.hoisted(() => ({ role: "COORDENADOR" }));
vi.mock("../../auth/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "usuario-teste", name: "Usuário Teste", role: auth.role },
    isDemo: true,
    token: null,
  }),
}));

function SeedCandidate() {
  const { createCandidate } = useCandidates();
  useEffect(() => {
    createCandidate({
      name: "Maria Teste",
      code: "CAND-001",
      studyId: "estudo-1",
      studyTitle: "Estudo fictício",
    });
  }, [createCandidate]);
  return null;
}

function mount() {
  render(
    <MemoryRouter initialEntries={["/candidates"]}>
      <CandidatesProvider>
        <SeedCandidate />
        <CandidatesPage />
      </CandidatesProvider>
    </MemoryRouter>,
  );
}

describe("Task #3629 — integração local da listagem de candidatos", () => {
  beforeEach(() => {
    auth.role = "COORDENADOR";
    vi.stubGlobal("crypto", {
      randomUUID: () => "12345678-1234-4000-8000-123456789abc",
    });
  });

  it("abre formulário, registra consentimento simulado e exibe o status na listagem", async () => {
    mount();
    const action = await screen.findAllByRole("button", {
      name: "Registrar consentimento",
    });
    fireEvent.click(action[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar consentimento simulado" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      /Nenhum dado foi enviado à API/i,
    );
    expect(screen.getAllByText("Registrado (simulado)").length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByRole("button", { name: "Ver registro" }).length,
    ).toBeGreaterThan(0);
  });

  it("não apresenta ação de registro para um perfil somente leitura", async () => {
    auth.role = "PESQUISADOR";
    mount();
    await screen.findAllByText("Maria Teste");
    expect(
      screen.queryByRole("button", { name: "Registrar consentimento" }),
    ).not.toBeInTheDocument();
  });
});
