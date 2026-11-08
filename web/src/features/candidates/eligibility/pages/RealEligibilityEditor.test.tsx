import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RealEligibilityEditor } from "./RealEligibilityEditor";
import type { StudyCriterion } from "../types";

const api = vi.hoisted(() => ({
  create: vi.fn(),
  list: vi.fn(),
  get: vi.fn(),
}));
vi.mock("../services/EligibilityApi", () => ({
  createEligibilityEvaluation: api.create,
  listEligibilityEvaluations: api.list,
  getEligibilityEvaluation: api.get,
}));
const criteria: StudyCriterion[] = [
  {
    id: "inc",
    studyId: "study",
    type: "INCLUSAO",
    order: 1,
    description: "Critério de inclusão",
  },
  {
    id: "exc",
    studyId: "study",
    type: "EXCLUSAO",
    order: 1,
    description: "Critério de exclusão",
  },
];
const evaluation = {
  id: "evaluation-1",
  candidateId: "candidate",
  result: "ELEGIVEL",
  evaluatedAt: "2026-11-08T13:00:00Z",
  answers: [
    {
      criterionId: "inc",
      criterionDescription: "Critério de inclusão",
      answer: "ATENDE",
    },
    {
      criterionId: "exc",
      criterionDescription: "Critério de exclusão",
      answer: "NAO_ATENDE",
    },
  ],
};
function mount(canWrite = true) {
  render(
    <RealEligibilityEditor
      studyId="study"
      candidateId="candidate"
      token="jwt"
      criteria={criteria}
      canWrite={canWrite}
    />,
  );
}
beforeEach(() => {
  vi.clearAllMocks();
  api.list.mockResolvedValue([]);
  api.get.mockResolvedValue(evaluation);
  api.create.mockResolvedValue(evaluation);
});

describe("#3622 — avaliação real", () => {
  it("impede enviar uma avaliação com critérios sem resposta", async () => {
    mount();
    await screen.findByText(/Nenhuma avaliação registrada/i);
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar avaliação na API" }),
    );
    expect(screen.getAllByRole("alert")).toHaveLength(2);
    expect(api.create).not.toHaveBeenCalled();
  });
  it("POST aguarda API e apresenta resultado oficial", async () => {
    mount();
    await screen.findByText(/Nenhuma avaliação registrada/i);
    fireEvent.click(screen.getAllByRole("radio", { name: "Atende" })[0]);
    fireEvent.click(screen.getByRole("radio", { name: "Ausente" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar avaliação na API" }),
    );
    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(1));
    expect(api.create.mock.calls[0][3]).toEqual({
      answers: [
        { criterionId: "inc", answer: "ATENDE" },
        { criterionId: "exc", answer: "NAO_ATENDE" },
      ],
    });
    expect(
      await screen.findByText(/Avaliação salva na API/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Último resultado confirmado/i),
    ).toBeInTheDocument();
  });
  it("aceita PENDENTE e não calcula resultado no cliente", async () => {
    const pending = { ...evaluation, result: "PENDENTE" };
    api.create.mockResolvedValueOnce(pending);
    mount();
    await screen.findByText(/Nenhuma avaliação registrada/i);
    fireEvent.click(screen.getAllByRole("radio", { name: "Pendente" })[0]);
    fireEvent.click(screen.getByRole("radio", { name: "Ausente" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar avaliação na API" }),
    );
    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(1));
    expect(api.create.mock.calls[0][3].answers[0].answer).toBe("PENDENTE");
    expect(
      await screen.findByText(/Avaliação salva na API/i),
    ).toHaveTextContent("Pendente");
  });
  it("PESQUISADOR pode consultar histórico, mas não fazer POST", async () => {
    api.list.mockResolvedValueOnce([evaluation]);
    mount(false);
    await screen.findByText(/Último resultado confirmado/i);
    expect(
      screen.queryByRole("button", { name: "Registrar avaliação na API" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ver respostas" }));
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith(
        "jwt",
        "study",
        "candidate",
        "evaluation-1",
      ),
    );
    expect(await screen.findByText("Critério de inclusão")).toBeInTheDocument();
  });
  it("erro do POST não exibe sucesso falso", async () => {
    api.create.mockRejectedValueOnce(new Error("Falha de rede"));
    mount();
    await screen.findByText(/Nenhuma avaliação registrada/i);
    fireEvent.click(screen.getAllByRole("radio", { name: "Atende" })[0]);
    fireEvent.click(screen.getByRole("radio", { name: "Ausente" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar avaliação na API" }),
    );
    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Se a conexão caiu/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Avaliação salva na API/i),
    ).not.toBeInTheDocument();
  });
});
