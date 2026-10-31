import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../auth/context/AuthContext";
import { StudyStatusDialog } from "./StudyStatusDialog";
import { ApiHttpError } from "../../../shared/api/apiErrors";
import type { Study } from "../types";

const study: Study = {
  id: "demo-1",
  title: "Estudo de teste",
  objective: "Objetivo fictício",
  responsible: { id: "p1", name: "Pesquisador" },
  startDate: "2026-01-01",
  endDate: "2026-12-01",
  participantLimit: 10,
  status: "PLANEJAMENTO",
};
const auth = {
  user: null,
  status: "anonymous" as const,
  token: null,
  isAuthenticated: false,
  isDemo: false,
  isLoading: false,
  login: vi.fn(),
  startDemoSession: vi.fn(),
  clearDemoSession: vi.fn(),
  logout: vi.fn(),
};
function view(props: Partial<ComponentProps<typeof StudyStatusDialog>> = {}) {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const onSuccess = vi.fn();
  const onClose = vi.fn();
  render(
    <MemoryRouter>
      <AuthContext.Provider value={auth}>
        <StudyStatusDialog
          study={study}
          demo
          onConfirm={onConfirm}
          onSuccess={onSuccess}
          onClose={onClose}
          {...props}
        />
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return { onConfirm, onSuccess, onClose };
}
describe("RF07: janela de alteração de estado", () => {
  it("na demo, mostra o estado atual e confirma a próxima transição", async () => {
    const { onConfirm, onSuccess } = view();
    expect(screen.getByText("Planejamento")).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Recrutamento" }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Confirmar alteração" }),
    );
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("RECRUTAMENTO"));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith("RECRUTAMENTO"));
  });
  it("permite confirmar a próxima transição em sessão real", async () => {
    const { onConfirm, onSuccess } = view({ demo: false });
    fireEvent.click(
      screen.getByRole("button", { name: "Confirmar alteração" }),
    );
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("RECRUTAMENTO"));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith("RECRUTAMENTO"));
  });
  it("bloqueia avanço de estudo encerrado na demo", () => {
    view({ study: { ...study, status: "ENCERRADO" } });
    expect(
      screen.getByRole("button", { name: "Confirmar alteração" }),
    ).toBeDisabled();
    expect(
      screen.getByText(/não possui próximas transições/),
    ).toBeInTheDocument();
  });
  it("exibe mensagem de conflito 409 e não anuncia sucesso", async () => {
    const { onConfirm, onSuccess } = view({ demo: false });
    onConfirm.mockRejectedValueOnce(
      new ApiHttpError(409, "Transição não permitida"),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Confirmar alteração" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Transição não permitida",
    );
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("fecha pelo botão Cancelar", () => {
    const { onClose } = view();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
