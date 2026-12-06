import { afterEach, describe, expect, it, vi } from "vitest";
import type { StudyRecruitmentReport } from "../types";
import { getStudyReport } from "./reportApi";

const report: StudyRecruitmentReport = {
  studyId: "study-1",
  generatedAt: "2026-12-10T12:00:00Z",
  recruitment: {
    candidates: 10,
    eligible: 6,
    ineligible: 3,
    pendingEligibility: 1,
    consented: 5,
    included: 4,
    withdrawn: 1,
    activeParticipants: 3,
  },
  followUp: {
    plannedVisits: 1,
    scheduledVisits: 4,
    completedVisits: 3,
    absentVisits: 0,
    cancelledVisits: 1,
    pendingVisits: 0,
  },
  visitsByProtocol: [
    {
      plannedVisitId: "pv-1",
      visitName: "Triagem",
      visitOrder: 1,
      scheduled: 4,
      completed: 3,
      absent: 0,
      cancelled: 1,
      pending: 0,
    },
  ],
  visitsByStatus: { AGENDADA: 0, REALIZADA: 3, AUSENTE: 0, CANCELADA: 1 },
};

const emptyReport: StudyRecruitmentReport = {
  studyId: "study-2",
  generatedAt: "2026-12-10T12:00:00Z",
  recruitment: {
    candidates: 0,
    eligible: 0,
    ineligible: 0,
    pendingEligibility: 0,
    consented: 0,
    included: 0,
    withdrawn: 0,
    activeParticipants: 0,
  },
  followUp: {
    plannedVisits: 0,
    scheduledVisits: 0,
    completedVisits: 0,
    absentVisits: 0,
    cancelledVisits: 0,
    pendingVisits: 0,
  },
  visitsByProtocol: [],
  visitsByStatus: { AGENDADA: 0, REALIZADA: 0, AUSENTE: 0, CANCELADA: 0 },
};

afterEach(() => vi.unstubAllGlobals());

describe("Task #4200 — contrato HTTP do RF22", () => {
  it("GET consulta o relatório de recrutamento e acompanhamento do estudo com o token", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(report), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await getStudyReport("jwt", "study-1")).toEqual(report);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/reports/recruitment-follow-up");
    expect(config.method).toBe("GET");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(config.body).toBeUndefined();
  });

  it("codifica o id do estudo na URL", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(report), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await getStudyReport("jwt", "a/b");
    expect(fetchMock.mock.calls[0][0]).toContain(
      "/api/studies/a%2Fb/reports/recruitment-follow-up",
    );
  });

  it("relatório de estudo sem registros é uma resposta válida (zeros), não um erro", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify(emptyReport), { status: 200 })),
    );
    await expect(getStudyReport("jwt", "study-2")).resolves.toEqual(emptyReport);
  });

  it.each([401, 403, 404, 500])("GET HTTP %i não é tratado como relatório vazio", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(getStudyReport("jwt", "study-1")).rejects.toMatchObject({ status });
  });

  it("falha de conexão vira erro, não relatório", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(getStudyReport("jwt", "study-1")).rejects.toBeTruthy();
  });
});