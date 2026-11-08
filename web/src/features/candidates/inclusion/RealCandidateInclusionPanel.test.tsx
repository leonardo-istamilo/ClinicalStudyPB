import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Candidate } from "../types";
import { findCandidateConsent } from "../consent/services/CandidateConsentApi";
import { listEligibilityEvaluations } from "../eligibility/services/EligibilityApi";
import { useIncludedParticipants } from "./hooks/useIncludedParticipants";
import { includeCandidate } from "./services/IncludedParticipantsApi";
import { RealCandidateInclusionPanel } from "./RealCandidateInclusionPanel";

vi.mock("../consent/services/CandidateConsentApi", () => ({
  findCandidateConsent: vi.fn(),
}));
vi.mock("../eligibility/services/EligibilityApi", () => ({
  listEligibilityEvaluations: vi.fn(),
}));
vi.mock("./services/IncludedParticipantsApi", () => ({
  includeCandidate: vi.fn(),
}));
vi.mock("./hooks/useIncludedParticipants", () => ({
  useIncludedParticipants: vi.fn(),
}));
const consent = vi.mocked(findCandidateConsent);
const evaluations = vi.mocked(listEligibilityEvaluations);
const include = vi.mocked(includeCandidate);
const inclusion = vi.mocked(useIncludedParticipants);
const refresh = vi.fn();
const candidate: Candidate = {
  id: "c1",
  studyId: "s1",
  name: "Maria Fictícia",
  code: "CAND-001",
  studyTitle: "Estudo RF11",
  status: "CADASTRADO",
  createdAt: "2026-11-08T12:00:00Z",
};
const saved = {
  id: "inc1",
  studyId: "s1",
  candidateId: "c1",
  includedAt: "2026-11-08T18:00:00Z",
};

function mount(canInclude = true) {
  const onIncluded = vi.fn();
  render(
    <MemoryRouter>
      <RealCandidateInclusionPanel
        candidate={candidate}
        token="jwt"
        canInclude={canInclude}
        onIncluded={onIncluded}
        onClose={vi.fn()}
      />
    </MemoryRouter>,
  );
  return onIncluded;
}

beforeEach(() => {
  vi.clearAllMocks();
  consent.mockResolvedValue({
    id: "co1",
    candidateId: "c1",
    studyId: "s1",
    decision: "ACEITO",
    acceptedAt: "2026-11-08T17:00:00Z",
    registeredById: null,
    note: null,
  });
  evaluations.mockResolvedValue([
    {
      id: "e1",
      candidateId: "c1",
      result: "ELEGIVEL",
      evaluatedAt: "2026-11-08T16:00:00Z",
      answers: [],
    },
  ]);
  include.mockResolvedValue(saved);
  inclusion.mockReturnValue({
    lookup: () => ({ status: "not_included" }),
    refresh,
    loading: false,
    errorCount: 0,
    includedCount: 0,
  });
});

describe("Task #3639 — confirmação real de inclusão", () => {
  it("COORDENADOR confirma, envia POST sem assumir inclusão antes do HTTP 201", async () => {
    const onIncluded = mount();
    const button = screen.getByRole("button", {
      name: "Confirmar inclusão na API",
    });
    expect(button).toBeDisabled();
    await screen.findByText(/Última avaliação:/i);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(button).toBeEnabled();
    fireEvent.click(button);
    await waitFor(() =>
      expect(include).toHaveBeenCalledWith("jwt", "s1", "c1"),
    );
    await screen.findByText(/Participante incluído no estudo/i);
    expect(onIncluded).toHaveBeenCalledWith(saved);
    expect(refresh).toHaveBeenCalled();
  });

  it("PESQUISADOR pode consultar, mas não enviar inclusão", async () => {
    mount(false);
    await screen.findByText(/Última avaliação:/i);
    expect(
      screen.queryByRole("button", { name: "Confirmar inclusão na API" }),
    ).not.toBeInTheDocument();
    expect(include).not.toHaveBeenCalled();
  });

  it("não permite incluir quando a avaliação mais recente não é elegível", async () => {
    evaluations.mockResolvedValue([
      {
        id: "e1",
        candidateId: "c1",
        result: "INELEGIVEL",
        evaluatedAt: "2026-11-08T16:00:00Z",
        answers: [],
      },
    ]);
    mount();
    await screen.findByText(/INELEGIVEL/);
    expect(
      screen.getByRole("button", { name: "Confirmar inclusão na API" }),
    ).toBeDisabled();
  });

  it("consentimento RECUSADO não autoriza inclusão", async () => {
    consent.mockResolvedValue({
      id: "co1",
      studyId: "s1",
      candidateId: "c1",
      decision: "RECUSADO",
      acceptedAt: "2026-11-08T17:00:00Z",
      registeredById: null,
      note: null,
    });
    mount();
    await screen.findByText(/Recusado/);
    expect(
      screen.getByRole("button", { name: "Confirmar inclusão na API" }),
    ).toBeDisabled();
  });

  it("apresenta inclusão já persistida e não tenta duplicar POST", async () => {
    inclusion.mockReturnValue({
      lookup: () => ({ status: "included", participant: saved }),
      refresh,
      loading: false,
      errorCount: 0,
      includedCount: 1,
    });
    mount();
    await screen.findByText(/Participante incluído no estudo/i);
    expect(
      screen.queryByRole("button", { name: "Confirmar inclusão na API" }),
    ).not.toBeInTheDocument();
    expect(include).not.toHaveBeenCalled();
  });

  it("não confunde falha na consulta com candidato não incluído", async () => {
    inclusion.mockReturnValue({
      lookup: () => ({ status: "error", message: "Falha de conexão" }),
      refresh,
      loading: false,
      errorCount: 1,
      includedCount: 0,
    });
    mount();
    await screen.findByText(/Falha ao consultar participantes incluídos/i);
    expect(
      screen.getByRole("button", { name: "Confirmar inclusão na API" }),
    ).toBeDisabled();
    expect(include).not.toHaveBeenCalled();
  });

  it("HTTP 422 não marca como incluído e apresenta erro do backend", async () => {
    include.mockRejectedValue({ status: 422, message: "Sem consentimento" });
    mount();
    await screen.findByText(/Última avaliação:/i);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Confirmar inclusão na API" }),
    );
    await screen.findByText(/O backend valida a última avaliação/i);
    expect(
      screen.queryByText(/Participante incluído no estudo/i),
    ).not.toBeInTheDocument();
  });
});
