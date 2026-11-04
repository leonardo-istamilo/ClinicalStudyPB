import { useEffect, useRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandidatesProvider } from "../context/CandidatesProvider";
import { useCandidates } from "../context/CandidatesContext";
import { CandidatesPage } from "./CandidatesPage";
import { demoStudyCriteria } from "../eligibility/hooks/useStudyCriteria";

const auth = vi.hoisted(() => ({ role: "COORDENADOR" }));
vi.mock("../../auth/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "user1", role: auth.role },
    isDemo: true,
    token: null,
  }),
}));

function Seed({ ready }: { ready: boolean }) {
  const { createCandidate, candidates, recordConsent, saveEvaluation } =
    useCandidates();
  const prepared = useRef(false);
  useEffect(() => {
    if (candidates.length > 0) return;
    createCandidate({
      name: "Maria Teste",
      email: "maria@example.com",
      phone: "",
      studyId: "study1",
      studyTitle: "Estudo fictício",
    });
  }, [candidates.length, createCandidate]);
  useEffect(() => {
    if (!ready || prepared.current || candidates.length === 0) return;
    prepared.current = true;
    const candidate = candidates[0];
    recordConsent(candidate.id, { confirmed: true, observations: "" });
    const criteria = demoStudyCriteria("study1");
    saveEvaluation(
      candidate.id,
      criteria,
      Object.fromEntries(
        criteria.map((c) => [c.id, c.type === "INCLUSAO" ? "SIM" : "NAO"]),
      ),
    );
  }, [candidates, ready, recordConsent, saveEvaluation]);
  return null;
}
function mount(ready = false) {
  render(
    <MemoryRouter initialEntries={["/candidates"]}>
      <CandidatesProvider>
        <Seed ready={ready} />
        <CandidatesPage />
      </CandidatesProvider>
    </MemoryRouter>,
  );
}
beforeEach(() => {
  auth.role = "COORDENADOR";
  vi.stubGlobal("crypto", {
    randomUUID: () => "11111111-1111-4111-8111-111111111111",
  });
});

describe("#3638 — ação na listagem", () => {
  it("COORDENADOR vê a ação e as pendências da prévia", async () => {
    mount();
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Solicitar inclusão" }))[0],
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText(/Registre o consentimento simulado/i),
    ).toBeInTheDocument();
  });
  it("ADMIN não vê a ação de inclusão provisória", async () => {
    auth.role = "ADMIN";
    mount();
    await screen.findAllByText("Maria Teste");
    expect(
      screen.queryByRole("button", { name: "Solicitar inclusão" }),
    ).not.toBeInTheDocument();
  });
  it("prepara prévia local após consentimento e avaliação, sem marcar incluído", async () => {
    mount(true);
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Solicitar inclusão" }))[0],
    );
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Preparar solicitação (simulação)" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByText(/Nenhum candidato foi incluído/i),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText("Prévia registrada (local)").length,
    ).toBeGreaterThan(0);
  });
});
