import { describe, expect, it } from "vitest";
import { buildHistory, historyFromApi, summarizeHistory } from "./buildHistory";
import type { VisitEvaluationResult } from "../visits/results/types";
import type { ScheduledVisit } from "../visits/scheduling/types";
import type { ParticipantHistoryResponse } from "./types";

const visit = (over: Partial<ScheduledVisit> & Pick<ScheduledVisit, "id">): ScheduledVisit => ({
  studyId: "s1",
  includedParticipantId: "p1",
  plannedVisitId: "pv1",
  scheduledAt: "2026-11-10T12:00:00Z",
  status: "AGENDADA",
  ...over,
});

const result = (over: Partial<VisitEvaluationResult> & Pick<VisitEvaluationResult, "id">): VisitEvaluationResult => ({
  scheduledVisitId: "v1",
  visitActivityId: "a1",
  activityName: "Aferição",
  plannedVisitId: "pv1",
  resultValue: "120/80",
  notes: "",
  recordedAt: "2026-11-10T13:00:00Z",
  ...over,
});

const planned = [
  { id: "pv1", name: "Triagem" },
  { id: "pv2", name: "Semana 2" },
];

describe("buildHistory (sessão demonstrativa)", () => {
  it("considera só as visitas do participante e as ordena do mais antigo para o mais recente", () => {
    const { entries } = buildHistory({
      participantId: "p1",
      scheduledVisits: [
        visit({ id: "v2", plannedVisitId: "pv2", scheduledAt: "2026-11-24T12:00:00Z" }),
        visit({ id: "v1", scheduledAt: "2026-11-10T12:00:00Z" }),
        visit({ id: "v9", includedParticipantId: "outro", scheduledAt: "2026-11-01T12:00:00Z" }),
      ],
      plannedVisits: planned,
      getResults: () => [],
    });
    expect(entries.map((entry) => entry.scheduledVisitId)).toEqual(["v1", "v2"]);
    expect(entries.map((entry) => entry.visitName)).toEqual(["Triagem", "Semana 2"]);
  });

  it("usa o nome devolvido pela API quando a visita prevista não está carregada", () => {
    const { entries } = buildHistory({
      participantId: "p1",
      scheduledVisits: [visit({ id: "v1", plannedVisitId: "pvX", plannedVisitName: "Visita da API" })],
      plannedVisits: planned,
      getResults: () => [],
    });
    expect(entries[0].visitName).toBe("Visita da API");
    const semNome = buildHistory({
      participantId: "p1",
      scheduledVisits: [visit({ id: "v1", plannedVisitId: "pvX" })],
      plannedVisits: planned,
      getResults: () => [],
    });
    expect(semNome.entries[0].visitName).toBe("Visita");
  });

  it("anexa os resultados de cada visita em ordem cronológica de registro", () => {
    const { entries, summary } = buildHistory({
      participantId: "p1",
      scheduledVisits: [visit({ id: "v1", status: "REALIZADA" })],
      plannedVisits: planned,
      getResults: () => [
        result({ id: "r2", recordedAt: "2026-11-10T15:00:00Z" }),
        result({ id: "r1", recordedAt: "2026-11-10T13:00:00Z" }),
      ],
    });
    expect(entries[0].results.map((item) => item.id)).toEqual(["r1", "r2"]);
    expect(summary.results).toBe(2);
  });

  it("devolve histórico vazio para participante sem visitas agendadas", () => {
    const { entries, summary } = buildHistory({
      participantId: "p1",
      scheduledVisits: [visit({ id: "v9", includedParticipantId: "outro" })],
      plannedVisits: planned,
      getResults: () => [],
    });
    expect(entries.length).toBe(0);
    expect(summary.total).toBe(0);
  });
});

describe("historyFromApi (sessão autenticada)", () => {
  const response: ParticipantHistoryResponse = {
    participantId: "p1",
    studyId: "s1",
    visits: [
      {
        scheduledVisitId: "v2",
        plannedVisitId: "pv2",
        plannedVisitName: "Semana 2",
        scheduledAt: "2026-11-24T12:00:00Z",
        status: "AGENDADA",
        results: [],
      },
      {
        scheduledVisitId: "v1",
        plannedVisitId: "pv1",
        plannedVisitName: "Triagem",
        scheduledAt: "2026-11-10T12:00:00Z",
        status: "REALIZADA",
        // a API devolve os resultados do mais recente para o mais antigo
        results: [
          result({ id: "r2", recordedAt: "2026-11-10T15:00:00Z" }),
          result({ id: "r1", recordedAt: "2026-11-10T13:00:00Z" }),
        ],
      },
    ],
  };

  it("ordena as visitas e os resultados em ordem cronológica", () => {
    const entries = historyFromApi(response);
    expect(entries.map((entry) => entry.scheduledVisitId)).toEqual(["v1", "v2"]);
    expect(entries[0].results.map((item) => item.id)).toEqual(["r1", "r2"]);
    expect(entries[0].visitName).toBe("Triagem");
  });

  it("aceita um histórico sem visitas", () => {
    expect(historyFromApi({ participantId: "p1", studyId: "s1", visits: [] })).toEqual([]);
  });
});

describe("summarizeHistory", () => {
  it("conta as visitas por situação de comparecimento e os resultados", () => {
    const entries = historyFromApi({
      participantId: "p1",
      studyId: "s1",
      visits: (["REALIZADA", "AUSENTE", "CANCELADA", "AGENDADA", "REALIZADA"] as const).map(
        (status, index) => ({
          scheduledVisitId: `v${index}`,
          plannedVisitId: "pv1",
          plannedVisitName: "Visita",
          scheduledAt: `2026-11-${10 + index}T12:00:00Z`,
          status,
          results: status === "REALIZADA" ? [result({ id: `r${index}` })] : [],
        }),
      ),
    });
    expect(summarizeHistory(entries)).toEqual({
      total: 5,
      scheduled: 1,
      performed: 2,
      absent: 1,
      cancelled: 1,
      results: 2,
    });
  });
});