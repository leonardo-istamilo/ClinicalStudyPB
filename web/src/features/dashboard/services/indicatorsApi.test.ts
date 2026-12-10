import { afterEach, describe, expect, it, vi } from "vitest";
import type { StudyIndicators } from "../types";
import { getStudyIndicators } from "./indicatorsApi";

const indicators: StudyIndicators = {
  studyId: "study-1",
  generatedAt: "2026-12-10T12:00:00Z",
  candidates: { total: 10, byStatus: { CADASTRADO: 10 } },
  participants: {
    limit: 40,
    totalIncluded: 6,
    active: 5,
    withdrawn: 1,
    remainingSlots: 35,
    occupancyRate: 12.5,
  },
  visits: {
    total: 12,
    scheduled: 3,
    completed: 6,
    absent: 2,
    cancelled: 1,
    attendanceRate: 75,
    byStatus: { AGENDADA: 3, REALIZADA: 6, AUSENTE: 2, CANCELADA: 1 },
  },
};

const emptyIndicators: StudyIndicators = {
  studyId: "study-2",
  generatedAt: "2026-12-10T12:00:00Z",
  candidates: { total: 0, byStatus: { CADASTRADO: 0 } },
  participants: { limit: 40, totalIncluded: 0, active: 0, withdrawn: 0, remainingSlots: 40, occupancyRate: 0 },
  visits: {
    total: 0,
    scheduled: 0,
    completed: 0,
    absent: 0,
    cancelled: 0,
    attendanceRate: 0,
    byStatus: { AGENDADA: 0, REALIZADA: 0, AUSENTE: 0, CANCELADA: 0 },
  },
};

afterEach(() => vi.unstubAllGlobals());

describe("Task #4193 — contrato HTTP do RF21", () => {
  it("GET consulta os indicadores do estudo com o token", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(indicators), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await getStudyIndicators("jwt", "study-1")).toEqual(indicators);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/indicators");
    expect(config.method).toBe("GET");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(config.body).toBeUndefined();
  });

  it("codifica o id do estudo na URL", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(indicators), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await getStudyIndicators("jwt", "a/b");
    expect(fetchMock.mock.calls[0][0]).toContain("/api/studies/a%2Fb/indicators");
  });

  it("estudo sem registros é uma resposta válida (totais em zero), não um erro", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify(emptyIndicators), { status: 200 })),
    );
    await expect(getStudyIndicators("jwt", "study-2")).resolves.toEqual(emptyIndicators);
  });

  it.each([401, 403, 404, 500])("GET HTTP %i não é tratado como painel vazio", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(getStudyIndicators("jwt", "study-1")).rejects.toMatchObject({ status });
  });

  it("falha de conexão vira erro, não painel", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(getStudyIndicators("jwt", "study-1")).rejects.toBeTruthy();
  });
});