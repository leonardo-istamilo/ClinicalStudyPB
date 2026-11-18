import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../auth/context/AuthContext";
import { SchedulingProvider } from "../context/SchedulingProvider";
import { SchedulingFormPage } from "./SchedulingFormPage";
import { StudySchedulingPage } from "./StudySchedulingPage";

vi.mock("../../../context/StudiesContext", () => ({
  useStudies: () => ({ studies: [{ id: "s1", title: "Estudo A" }], findStudyById: vi.fn() }),
}));
vi.mock("../../context/VisitsContext", () => ({
  useVisits: () => ({
    getVisits: () => [
      { id: "v1", studyId: "s1", name: "Triagem", order: 1, day: 0, description: "", windowBeforeDays: 0, windowAfterDays: 0, activities: [] },
    ],
    getState: () => ({ loading: false, error: null }),
    loadVisits: vi.fn().mockResolvedValue(undefined),
  }),
}));
vi.mock("../hooks/useSchedulableParticipants", () => ({
  useSchedulableParticipants: () => ({
    participants: [
      { id: "inc-1", candidateId: "c1", name: "Maria Fictícia", code: "CAND-001", includedAt: "2026-11-01T12:00:00.000Z" },
    ],
    loading: false,
    error: null,
    reload: vi.fn(),
  }),
}));

const created = {
  id: "sv-1",
  studyId: "s1",
  includedParticipantId: "inc-1",
  plannedVisitId: "v1",
  plannedVisitName: "Triagem",
  scheduledAt: "2099-01-10T12:30:00Z",
  status: "AGENDADA",
};

function setup() {
  const auth = {
    user: { id: "u1", name: "Coord", email: "c@c.com", role: "COORDENADOR" as const },
    status: "authenticated" as const,
    token: "jwt",
    isAuthenticated: true,
    isDemo: false,
    isLoading: false,
    login: vi.fn(),
    startDemoSession: vi.fn(),
    clearDemoSession: vi.fn(),
    logout: vi.fn(),
  };
  render(
    <MemoryRouter initialEntries={["/studies/s1/scheduling/new"]}>
      <AuthContext.Provider value={auth}>
        <SchedulingProvider>
          <Routes>
            <Route path="/studies/:studyId/scheduling/new" element={<SchedulingFormPage />} />
            <Route path="/studies/:studyId/scheduling" element={<StudySchedulingPage />} />
          </Routes>
        </SchedulingProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(await screen.findByLabelText(/Participante/), "inc-1");
  await user.selectOptions(screen.getByLabelText(/^Visita/), "v1");
  await user.type(screen.getByLabelText(/Data/), "2099-01-10");
  await user.type(screen.getByLabelText(/Horário/), "09:30");
  await user.click(screen.getByRole("button", { name: "Agendar visita" }));
}

afterEach(() => vi.unstubAllGlobals());

describe("SchedulingFormPage — sessão real (RF12 / #3841)", () => {
  it("envia o agendamento à API e volta para a listagem já com o item criado", async () => {
    const stored: unknown[] = [];
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        stored.push(created);
        return Promise.resolve(new Response(JSON.stringify(created), { status: 201 }));
      }
      return Promise.resolve(new Response(JSON.stringify(stored), { status: 200 }));
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = setup();
    await fillAndSubmit(user);

    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(String(post[0])).toContain("/api/studies/s1/scheduled-visits");
    expect(post[1]!.headers).toMatchObject({ Authorization: "Bearer jwt" });
    const body = JSON.parse(String(post[1]!.body));
    expect(body).toEqual({
      includedParticipantId: "inc-1",
      plannedVisitId: "v1",
      scheduledAt: new Date(2099, 0, 10, 9, 30).toISOString(),
    });

    expect(await screen.findByRole("status")).toHaveTextContent("Visita agendada com sucesso.");
    const row = (await screen.findByText("Maria Fictícia")).closest("tr")!;
    expect(row).toHaveTextContent("Triagem");
    expect(row).toHaveTextContent("Agendada");
  });

  it("mostra a mensagem do backend e permanece no formulário quando a API recusa (409)", async () => {
    const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
      Promise.resolve(
        init?.method === "POST"
          ? new Response(JSON.stringify({ message: "Participante já agendado para esta visita." }), { status: 409 })
          : new Response(JSON.stringify([]), { status: 200 }),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = setup();
    await fillAndSubmit(user);

    expect(await screen.findByText("Participante já agendado para esta visita.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Agendar visita" })).toBeEnabled();
    expect(screen.queryByRole("heading", { name: "Agendamentos" })).not.toBeInTheDocument();
  });

  it("bloqueia no formulário o duplicado que a API já lista, sem chamar o POST", async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(new Response(JSON.stringify([created]), { status: 200 })),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = setup();
    await fillAndSubmit(user);

    expect(await screen.findByText(/já possui agendamento para esta visita/i)).toBeInTheDocument();
    expect(fetchMock.mock.calls.every(([, init]) => init?.method !== "POST")).toBe(true);
  });
});
