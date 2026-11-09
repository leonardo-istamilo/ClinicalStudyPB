import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiHttpError } from "../../../shared/api/apiErrors";
import type { Candidate } from "../types";
import { RealCandidateConsentPanel } from "./RealCandidateConsentPanel";
import {
  findCandidateConsent,
  registerCandidateConsent,
} from "./services/CandidateConsentApi";

vi.mock("./services/CandidateConsentApi", () => ({
  findCandidateConsent: vi.fn(),
  registerCandidateConsent: vi.fn(),
}));
const query = vi.mocked(findCandidateConsent);
const register = vi.mocked(registerCandidateConsent);
const candidate: Candidate = {
  id: "candidate-1",
  studyId: "study-1",
  studyTitle: "Estudo Teste",
  code: "CAND-001",
  name: "Maria Fictícia",
  status: "CADASTRADO",
  createdAt: "2026-11-08T12:00:00Z",
};
const saved = {
  id: "consent-1",
  studyId: "study-1",
  candidateId: "candidate-1",
  decision: "ACEITO" as const,
  acceptedAt: "2026-11-08T13:00:00Z",
  registeredById: null,
  note: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  query.mockResolvedValue(null);
});
afterEach(() => vi.restoreAllMocks());

function mount(canRegister: boolean, onRegistered = vi.fn()) {
  render(
    <RealCandidateConsentPanel
      candidate={candidate}
      token="jwt"
      canRegister={canRegister}
      onRegistered={onRegistered}
    />,
  );
  return { onRegistered };
}

describe("Task #3630 — UI autenticada RF10", () => {
  it("consulta o registro, exige confirmação e envia POST real sem observações", async () => {
    register.mockResolvedValue(saved);
    const { onRegistered } = mount(true);
    const submit = await screen.findByRole("button", {
      name: "Registrar aceite na API",
    });
    expect(submit).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    await waitFor(() =>
      expect(register).toHaveBeenCalledWith("jwt", "study-1", "candidate-1"),
    );
    expect(
      await screen.findByText(/registrado no PostgreSQL/),
    ).toBeInTheDocument();
    expect(onRegistered).toHaveBeenCalledWith(saved);
    expect(
      screen.queryByText(/Observações \(opcional\)/),
    ).not.toBeInTheDocument();
  });

  it("PESQUISADOR consulta, mas não encontra ação de registro", async () => {
    mount(false);
    expect(
      await screen.findByText(/somente permissão de consulta/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Registrar aceite na API/ }),
    ).not.toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it("aceite existente retornado pelo GET impede cadastro duplicado", async () => {
    query.mockResolvedValue(saved);
    mount(true);
    expect(
      await screen.findByText(/registrado no PostgreSQL/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Registrar aceite na API" }),
    ).not.toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it("falha HTTP 403 não é confundida com consentimento ausente", async () => {
    query.mockRejectedValue(new ApiHttpError(403, "Sem permissão"));
    mount(true);
    expect(await screen.findByText(/Sem permissão/)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Registrar aceite na API" }),
    ).not.toBeInTheDocument();
  });

  it("falha no POST não produz mensagem de sucesso", async () => {
    register.mockRejectedValue(new ApiHttpError(500, "Falha no servidor"));
    mount(true);
    fireEvent.click(await screen.findByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar aceite na API" }),
    );
    expect(await screen.findByText("Falha no servidor")).toBeInTheDocument();
    expect(
      screen.queryByText(/registrado no PostgreSQL/),
    ).not.toBeInTheDocument();
  });

  it("409 recupera o consentimento existente e não duplica o POST", async () => {
    query.mockResolvedValueOnce(null).mockResolvedValueOnce(saved);
    register.mockRejectedValue(new ApiHttpError(409, "Já registrado"));
    mount(true);
    fireEvent.click(await screen.findByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar aceite na API" }),
    );
    expect(
      await screen.findByText(/já possui consentimento registrado no backend/),
    ).toBeInTheDocument();
    expect(register).toHaveBeenCalledTimes(1);
  });
});
