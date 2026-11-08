import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandidateEligibilityPage } from "./CandidateEligibilityPage";

const mocks = vi.hoisted(() => ({
  role: "COORDENADOR",
  list: vi.fn(),
}));
vi.mock("../../../auth/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "u1", role: mocks.role },
    isDemo: false,
    token: "token-real",
  }),
}));
vi.mock("../../context/CandidatesContext", () => ({
  useCandidates: () => ({
    findCandidate: () => ({
      id: "c1",
      name: "Maria Fictícia",
      studyId: "s1",
      studyTitle: "Estudo A",
    }),
    getEvaluation: () => undefined,
    saveEvaluation: vi.fn(),
    loadingCandidates: false,
  }),
}));
vi.mock("../hooks/useStudyCriteria", () => ({
  useStudyCriteria: () => ({
    criteria: [
      {
        id: "cr1",
        studyId: "s1",
        type: "INCLUSAO",
        description: "Idade fictícia",
        order: 1,
      },
    ],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));
vi.mock("../services/EligibilityApi", () => ({
  listEligibilityEvaluations: mocks.list,
  createEligibilityEvaluation: vi.fn(),
  getEligibilityEvaluation: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.role = "COORDENADOR";
  mocks.list.mockResolvedValue([]);
});
function mount() {
  render(
    <MemoryRouter initialEntries={["/candidates/c1/eligibility"]}>
      <Routes>
        <Route
          path="/candidates/:candidateId/eligibility"
          element={<CandidateEligibilityPage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("#3622 — página conectada à avaliação real", () => {
  it("COORDENADOR usa a API de avaliações, não o registro local", async () => {
    mount();
    expect(screen.getByText(/Maria Fictícia/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Registrar avaliação na API" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Nenhuma avaliação registrada/i),
    ).toBeInTheDocument();
    expect(mocks.list).toHaveBeenCalledWith(
      "token-real",
      "s1",
      "c1",
      expect.anything(),
    );
  });
  it("PESQUISADOR pode consultar histórico, mas não registrar", async () => {
    mocks.role = "PESQUISADOR";
    mount();
    expect(
      await screen.findByText(/Nenhuma avaliação registrada/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Registrar avaliação na API" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/somente COORDENADOR/i)).toBeInTheDocument();
  });
});
