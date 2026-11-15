import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../auth/context/AuthContext";
import { WithdrawalDialog } from "./WithdrawalDialog";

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

function setup(props: Partial<ComponentProps<typeof WithdrawalDialog>> = {}) {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const onSuccess = vi.fn();
  const onClose = vi.fn();
  render(
    <MemoryRouter>
      <AuthContext.Provider value={auth}>
        <WithdrawalDialog
          participant={{
            id: "p1",
            candidateId: "c1",
            name: "Maria Fictícia",
            code: "CAND-001",
            includedAt: "2026-11-01T12:00:00.000Z",
          }}
          studyTitle="Estudo A"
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

describe("WithdrawalDialog (RF16 / #3853)", () => {
  it("apresenta as informações do participante e do estudo", () => {
    setup();
    expect(screen.getByRole("dialog", { name: "Registrar retirada de participante" })).toBeInTheDocument();
    expect(screen.getByText("Maria Fictícia")).toBeInTheDocument();
    expect(screen.getByText("CAND-001")).toBeInTheDocument();
    expect(screen.getByText("Estudo A")).toBeInTheDocument();
    expect(screen.getByText("Ativo")).toBeInTheDocument();
  });

  it("previne confirmação acidental: foco em Voltar e botão bloqueado até marcar a confirmação", async () => {
    const { onConfirm, user } = setup();
    expect(screen.getByRole("button", { name: "Voltar" })).toHaveFocus();
    const confirm = screen.getByRole("button", { name: "Registrar retirada" });
    expect(confirm).toBeDisabled();
    await user.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole("checkbox", { name: /Confirmo que o participante solicitou/ }));
    expect(confirm).toBeEnabled();
    // Desmarcar bloqueia de novo.
    await user.click(screen.getByRole("checkbox"));
    expect(confirm).toBeDisabled();
  });

  it("registra uma única vez e avisa o sucesso", async () => {
    const { onConfirm, onSuccess, user } = setup();
    await user.click(screen.getByRole("checkbox"));
    await user.dblClick(screen.getByRole("button", { name: "Registrar retirada" }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("mostra o erro e mantém o diálogo aberto quando o registro falha", async () => {
    const { onSuccess, user } = setup({ onConfirm: vi.fn().mockRejectedValue(new Error("Falhou")) });
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Registrar retirada" }));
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
