import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createEligibilityEvaluation,
  getEligibilityEvaluation,
  listEligibilityEvaluations,
} from "./EligibilityApi";

afterEach(() => vi.unstubAllGlobals());
const response = {
  id: "e1", candidateId: "c1", result: "ELEGIVEL", evaluatedAt: "2026-11-08T13:00:00Z",
  answers: [{ criterionId: "cr1", criterionDescription: "Idade", answer: "ATENDE" }],
};

describe("#3622 — contrato HTTP RF09", () => {
  it("POST com JWT e sem campos extras", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 201, json: async () => response });
    vi.stubGlobal("fetch", fetchMock);
    const payload = { answers: [{ criterionId: "cr1", answer: "ATENDE" as const }] };
    expect(await createEligibilityEvaluation("jwt", "s1", "c1", payload)).toEqual(response);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/s1/candidates/c1/evaluations");
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer jwt");
    expect(JSON.parse(options.body)).toEqual(payload);
  });
  it("GET histórico com JWT", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [response] });
    vi.stubGlobal("fetch", fetchMock);
    expect(await listEligibilityEvaluations("jwt", "s1", "c1")).toEqual([response]);
    expect(fetchMock.mock.calls[0][1].method).toBe("GET");
    expect(fetchMock.mock.calls[0][0]).toContain("/candidates/c1/evaluations");
  });
  it("GET por id com caminho codificado", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => response });
    vi.stubGlobal("fetch", fetchMock);
    expect(await getEligibilityEvaluation("jwt", "s1", "c1", "e1")).toEqual(response);
    expect(fetchMock.mock.calls[0][0]).toContain("/candidates/c1/evaluations/e1");
    expect(fetchMock.mock.calls[0][1].method).toBe("GET");
  });
  it("403 não vira resultado de sucesso", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false, status: 403, json: async () => ({ message: "proibido" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    await expect(createEligibilityEvaluation("jwt", "s1", "c1", { answers: [] }))
      .rejects.toMatchObject({ status: 403 });
  });
});
