import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { criteriaSignature } from "../eligibility/eligibilityValidation";
import type { StudyCriterion } from "../eligibility/types";
import type { Candidate } from "../types";
import { CandidateInclusionDialog } from "./CandidateInclusionDialog";

const criteria: StudyCriterion[] = [
  {
    id: "incl",
    studyId: "study1",
    type: "INCLUSAO",
    description: "Exemplo de inclusão",
    order: 1,
  },
  {
    id: "excl",
    studyId: "study1",
    type: "EXCLUSAO",
    description: "Exemplo de exclusão",
    order: 1,
  },
];
const criteriaHook = vi.hoisted(() => ({
  current: null as null | {
    criteria: StudyCriterion[];
    loading: boolean;
    error: string | null;
    reload: () => void;
  },
}));
vi.mock("../eligibility/hooks/useStudyCriteria", () => ({
  useStudyCriteria: () => criteriaHook.current,
}));

const candidate: Candidate = {
  id: "cand1",
  name: "Maria",
  code: "CAND-001",
  studyId: "study1",
  studyTitle: "Estudo fictício",
  status: "CADASTRADO",
  createdAt: "2026-11-03T12:00:00Z",
};
const consent = {
  candidateId: "cand1",
  studyId: "study1",
  recordedAt: "2026-11-03T12:00:00Z",
  recordedById: "coord1",
  observations: "",
  kind: "SIMULATED" as const,
};
const evaluation = {
  candidateId: "cand1",
  studyId: "study1",
  recordedAt: "2026-11-03T12:00:00Z",
  recordedById: "coord1",
  criteriaSignature: criteriaSignature(criteria),
  answers: { incl: "SIM" as const, excl: "NAO" as const },
  kind: "LOCAL_PREVIEW" as const,
};

function mount(
  options: Partial<Parameters<typeof CandidateInclusionDialog>[0]> = {},
) {
  const onPrepare = vi.fn();
  const onClose = vi.fn();
  render(
    <MemoryRouter>
      <CandidateInclusionDialog
        candidate={candidate}
        consent={consent}
        evaluation={evaluation}
        canPrepare
        onPrepare={onPrepare}
        onClose={onClose}
        {...options}
      />
    </MemoryRouter>,
  );
  return { onPrepare, onClose };
}
beforeEach(() => {
  criteriaHook.current = {
    criteria,
    loading: false,
    error: null,
    reload: vi.fn(),
  };
});

describe("#3638 — janela de prévia de inclusão", () => {
  it("informa claramente que nada será enviado para a API", () => {
    mount();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText(/nenhuma inclusão será enviada à API/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/nenhuma vaga será reservada/i),
    ).toBeInTheDocument();
  });
  it("somente habilita preparação após confirmação explícita e pré-checagem válida", () => {
    const { onPrepare } = mount();
    const button = screen.getByRole("button", {
      name: "Preparar solicitação (simulação)",
    });
    expect(button).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onPrepare).toHaveBeenCalledWith("cand1", criteria);
  });
  it("bloqueia prévia quando não há consentimento", () => {
    const { onPrepare } = mount({ consent: undefined });
    fireEvent.click(screen.getByRole("checkbox"));
    expect(
      screen.getByRole("button", { name: "Preparar solicitação (simulação)" }),
    ).toBeDisabled();
    expect(
      screen.getByText(/Registre o consentimento simulado/i),
    ).toBeInTheDocument();
    expect(onPrepare).not.toHaveBeenCalled();
  });
  it("bloqueia avaliação com resposta local incompatível", () => {
    const { onPrepare } = mount({
      evaluation: { ...evaluation, answers: { incl: "NAO", excl: "NAO" } },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    expect(
      screen.getByText(/critério[s]? de inclusão não atendidos/i),
    ).toBeInTheDocument();
    expect(onPrepare).not.toHaveBeenCalled();
  });
  it("não repete uma prévia local vigente", () => {
    const { onPrepare } = mount({
      existingPreview: {
        candidateId: "cand1",
        studyId: "study1",
        recordedAt: "2026-11-03T12:00:00Z",
        recordedById: "coord1",
        criteriaSignature: criteriaSignature(criteria),
        kind: "LOCAL_PREVIEW",
      },
    });
    expect(
      screen.getByText(/Prévia local de solicitação já registrada/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: "Preparar solicitação (simulação)",
      }),
    ).not.toBeInTheDocument();
    expect(onPrepare).not.toHaveBeenCalled();
  });
  it("fecha no Escape sem preparar nada", () => {
    const { onClose, onPrepare } = mount();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
    expect(onPrepare).not.toHaveBeenCalled();
  });
  it("não permite preparação quando perfil não tem permissão provisória", () => {
    mount({ canPrepare: false });
    expect(
      screen.queryByRole("button", {
        name: "Preparar solicitação (simulação)",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Seu perfil não pode preparar/i),
    ).toBeInTheDocument();
  });
  it("em falha do carregamento de RF05 não habilita a operação", () => {
    criteriaHook.current = {
      criteria: [],
      loading: false,
      error: "Falha de conexão",
      reload: vi.fn(),
    };
    mount();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(
      screen.getByRole("button", { name: "Preparar solicitação (simulação)" }),
    ).toBeDisabled();
    expect(screen.getByText("Falha de conexão")).toBeInTheDocument();
  });
});
