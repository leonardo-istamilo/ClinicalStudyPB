import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Candidate } from "../types";
import type { SimulatedConsent } from "../consent/types";
import { CandidateConsentDialog } from "./CandidateConsentDialog";

const candidate: Candidate = {
  id: "c-1",
  name: "Maria Teste",
  code: "CAND-001",
  studyId: "s-1",
  studyTitle: "Estudo fictício",
  status: "CADASTRADO",
  createdAt: "2026-10-31T13:00:00Z",
};

function mount(
  extra: Partial<Parameters<typeof CandidateConsentDialog>[0]> = {},
) {
  const onSave = vi.fn();
  const onClose = vi.fn();
  render(
    <CandidateConsentDialog
      candidate={candidate}
      canRegister
      onSave={onSave}
      onClose={onClose}
      {...extra}
    />,
  );
  return { onSave, onClose };
}

describe("Task #3629 — janela de consentimento simulado", () => {
  it("exibe candidato, estudo e ressalva de que não é consentimento real", () => {
    mount();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Maria Teste")).toBeInTheDocument();
    expect(screen.getByText("Estudo fictício")).toBeInTheDocument();
    expect(
      screen.getByText(/não representa consentimento real/i),
    ).toBeInTheDocument();
  });

  it("não permite registrar sem confirmação explícita", () => {
    const { onSave } = mount();
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar consentimento simulado" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Confirme que o consentimento/i,
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it("permite registrar observações de teste após marcar a confirmação", () => {
    const { onSave } = mount();
    fireEvent.change(screen.getByLabelText(/Observações \(opcional\)/), {
      target: { value: "  Teste acadêmico  " },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar consentimento simulado" }),
    );
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith("c-1", {
      confirmed: true,
      observations: "  Teste acadêmico  ",
    });
  });

  it("não salva quando a observação ultrapassa o limite", () => {
    const { onSave } = mount();
    fireEvent.change(screen.getByLabelText(/Observações \(opcional\)/), {
      target: { value: "x".repeat(501) },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar consentimento simulado" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      /no máximo 500 caracteres/i,
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it("cancela sem registrar", () => {
    const { onClose, onSave } = mount();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("permite fechar com Escape", () => {
    const { onClose } = mount();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("mostra o registro existente somente para leitura e não permite duplicar", () => {
    const existingConsent: SimulatedConsent = {
      candidateId: "c-1",
      studyId: "s-1",
      recordedAt: "2026-10-31T13:00:00Z",
      recordedById: "admin-1",
      observations: "Sem observações relevantes.",
      kind: "SIMULATED",
    };
    const { onSave } = mount({ existingConsent });
    expect(screen.getByText("Sem observações relevantes.")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: "Registrar consentimento simulado",
      }),
    ).not.toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("impede formulário de registro para perfil somente leitura", () => {
    mount({ canRegister: false });
    expect(
      screen.getByText(/não tem permissão para registrar/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: "Registrar consentimento simulado",
      }),
    ).not.toBeInTheDocument();
  });
});
