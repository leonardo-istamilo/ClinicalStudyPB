import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IncludedParticipantResponse } from "../inclusion/services/IncludedParticipantsApi";
import { CandidatesPage } from "./CandidatesPage";

const state = vi.hoisted(() => ({
  role: "COORDENADOR" as "COORDENADOR" | "PESQUISADOR",
  included: false,
  refresh: vi.fn(),
}));

vi.mock("../../auth/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "user-1", role: state.role },
    isDemo: false,
    token: "jwt",
  }),
}));
vi.mock("../context/CandidatesContext", () => ({
  useCandidates: () => ({
    candidates: [
      {
        id: "c1",
        studyId: "s1",
        name: "Maria",
        code: "CAND-001",
        studyTitle: "E1",
        status: "CADASTRADO",
        createdAt: "2026-11-08T12:00:00Z",
      },
    ],
    loadingCandidates: false,
    candidatesError: null,
    studies: [{ id: "s1", title: "E1" }],
    loadingStudies: false,
    studiesError: null,
    studiesTruncated: false,
    refreshCandidates: vi.fn(),
    getConsent: vi.fn(),
    recordConsent: vi.fn(),
    simulatedConsentCount: 0,
    getEvaluation: vi.fn(),
    getInclusionPreview: vi.fn(),
    prepareInclusionPreview: vi.fn(),
  }),
}));
vi.mock("../consent/hooks/useCandidateConsents", () => ({
  useCandidateConsents: () => ({
    lookup: () => ({ status: "registered", consent: { decision: "ACEITO" } }),
    registeredCount: 1,
    errorCount: 0,
    loading: false,
    refresh: vi.fn(),
  }),
}));
vi.mock("../inclusion/hooks/useIncludedParticipants", () => ({
  useIncludedParticipants: () => ({
    lookup: () =>
      state.included
        ? {
            status: "included",
            participant: {
              id: "inc1",
              studyId: "s1",
              candidateId: "c1",
              includedAt: "2026-11-08T18:00:00Z",
            },
          }
        : { status: "not_included" },
    refresh: state.refresh,
    includedCount: state.included ? 1 : 0,
    errorCount: 0,
    loading: false,
  }),
}));
vi.mock("../inclusion/RealCandidateInclusionPanel", () => ({
  RealCandidateInclusionPanel: ({
    onIncluded,
  }: {
    onIncluded?: (participant: IncludedParticipantResponse) => void;
  }) => (
    <button
      type="button"
      onClick={() => {
        state.included = true;
        onIncluded?.({
          id: "inc1",
          studyId: "s1",
          candidateId: "c1",
          includedAt: "2026-11-08T18:00:00Z",
        });
      }}
    >
      Simular retorno 201
    </button>
  ),
}));

beforeEach(() => {
  state.role = "COORDENADOR";
  state.included = false;
  state.refresh.mockClear();
});

function mount() {
  render(
    <MemoryRouter initialEntries={["/candidates"]}>
      <CandidatesPage />
    </MemoryRouter>,
  );
}

describe("Task #3639 — listagem real e permissões RF11", () => {
  it("COORDENADOR enxerga ação real e atualiza o status após confirmação", () => {
    mount();
    expect(screen.getAllByText("Não incluído").length).toBeGreaterThan(0);
    fireEvent.click(
      screen.getAllByRole("button", { name: "Incluir participante" })[0],
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Simular retorno 201" }),
    );
    expect(state.refresh).toHaveBeenCalled();
    expect(screen.getAllByText("Incluído (API)").length).toBeGreaterThan(0);
    expect(
      screen.getByText(/Inclusão confirmada pela API RF11/i),
    ).toBeInTheDocument();
  });

  it("PESQUISADOR consulta inclusão, mas não vê ação de registrar", () => {
    state.role = "PESQUISADOR";
    mount();
    expect(
      screen.queryByRole("button", { name: "Incluir participante" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: "Consultar inclusão" }).length,
    ).toBeGreaterThan(0);
  });

  it("persistência recuperada pelo GET aparece na listagem", () => {
    state.included = true;
    mount();
    expect(screen.getAllByText("Incluído (API)").length).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("button", { name: "Ver inclusão" }).length,
    ).toBeGreaterThan(0);
  });
});
