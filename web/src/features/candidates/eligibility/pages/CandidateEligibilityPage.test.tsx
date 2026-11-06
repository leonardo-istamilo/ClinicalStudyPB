import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandidatesProvider } from "../../context/CandidatesProvider";
import { useCandidates } from "../../context/CandidatesContext";
import { CandidateEligibilityPage } from "./CandidateEligibilityPage";
import type { ReactNode } from "react";

const auth = vi.hoisted(() => ({
  role: "COORDENADOR",
  isDemo: true,
  token: null as string | null,
}));
vi.mock("../../../auth/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "coordenador", role: auth.role },
    isDemo: auth.isDemo,
    token: auth.token,
  }),
}));
function Seed({ children }: { children: ReactNode }) {
  const { candidates, createCandidate } = useCandidates();
  // Avoid side effects during render: seed via a button.
  return (
    <>
      <button
        onClick={() =>
          createCandidate({
            name: "Maria",
            code: "CAND-001",
            studyId: "demo-1",
            studyTitle: "Estudo de teste",
          })
        }
      >
        Preparar candidato
      </button>
      {candidates.length > 0 && children}
    </>
  );
}
function mount() {
  render(
    <MemoryRouter
      initialEntries={[
        "/candidates/temp-12345678-1234-4000-8000-123456789abc/eligibility",
      ]}
    >
      <CandidatesProvider>
        <Seed>
          <Routes>
            <Route
              path="/candidates/:candidateId/eligibility"
              element={<CandidateEligibilityPage />}
            />
          </Routes>
        </Seed>
      </CandidatesProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Preparar candidato" }));
}
beforeEach(() => {
  auth.role = "COORDENADOR";
  auth.isDemo = true;
  auth.token = null;
  vi.stubGlobal("crypto", {
    randomUUID: () => "12345678-1234-4000-8000-123456789abc",
  });
});
describe("#3621 — formulário de avaliação", () => {
  it("apresenta candidato, critérios fictícios e ressalva de não persistência", () => {
    mount();
    expect(screen.getByText(/Candidato:/)).toHaveTextContent("Maria");
    expect(screen.getByRole("note")).toHaveTextContent(
      /nenhuma avaliação é enviada à API|Persistência e decisão oficial/i,
    );
    expect(screen.getAllByRole("radio")).toHaveLength(6);
  });
  it("impede registrar com critérios sem resposta", () => {
    mount();
    fireEvent.click(
      screen.getByRole("button", { name: /Registrar avaliação/ }),
    );
    expect(screen.getAllByRole("alert")).toHaveLength(3);
  });
  it("permite registrar localmente após responder todos os critérios", async () => {
    mount();
    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[0]);
    fireEvent.click(radios[2]);
    fireEvent.click(radios[5]);
    fireEvent.click(
      screen.getByRole("button", { name: /Registrar avaliação/ }),
    );
    await waitFor(() =>
      expect(
        screen.getByText(/Avaliação registrada SOMENTE nesta sessão/i),
      ).toBeInTheDocument(),
    );
  });
  it("PESQUISADOR vê critérios sem poder registrar (política provisória)", () => {
    auth.role = "PESQUISADOR";
    mount();
    expect(
      screen.queryByRole("button", { name: /Registrar avaliação/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Somente COORDENADOR/)).toBeInTheDocument();
  });
});
