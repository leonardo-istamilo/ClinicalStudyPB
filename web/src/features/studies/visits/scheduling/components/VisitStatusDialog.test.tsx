import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { VisitStatusDialog } from "./VisitStatusDialog";

const auth = {
  user: null,
  status: "anonymous" as const,
  token: null,
  isAuthenticated: false,
  isDemo: true,
  isLoading: false,
  login: vi.fn(),
  startDemoSession: vi.fn(),
  clearDemoSession: vi.fn(),
  logout: vi.fn(),
};

function setup(props: Partial<ComponentProps<typeof VisitStatusDialog>> = {}) {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const onSuccess = vi.fn();
  const onClose = vi.fn();
  render(
    <MemoryRouter>
      <AuthContext.Provider value={auth}>
        <VisitStatusDialog
          participantName="Maria Fictícia"
          visitName="Triagem"
          scheduledAt="2026-11-20T12:30:00.000Z"
          target="REALIZADA"
          demo
          onConfirm={onConfirm}
          onSuccess={onSuccess}
          onClose={onClose}
          {...props}
        />
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return { onConfirm, onSuccess, onClose, user: userEvent.setup() };
}

describe("VisitStatusDialog (RF13 / #3863)", () => {
  it("mostra participante, visita e a mudança de situação, com foco em Voltar", () => {
    setup();
    expect(screen.getByRole("dialog", { name: "Registrar realização da visita" })).toBeInTheDocument();
    expect(screen.getByText("Maria Fictícia")).toBeInTheDocument();
    expect(screen.getByText("Triagem")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Voltar" })).toHaveFocus();
  });

  it("não chama a ação antes da confirmação", () => {
    const { onConfirm } = setup();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirma e avisa o sucesso", async () => {
    const { onConfirm, onSuccess, user } = setup({ target: "AUSENTE" });
    await user.click(screen.getByRole("button", { name: "Confirmar ausência" }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("mostra o erro e mantém o diálogo aberto quando a ação falha", async () => {
    const { onSuccess, user } = setup({
      target: "CANCELADA",
      onConfirm: vi.fn().mockRejectedValue(new Error("Falhou")),
    });
    await user.click(screen.getByRole("button", { name: "Cancelar visita" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("fecha com Voltar e com Escape", async () => {
    const { onClose, user } = setup();
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
