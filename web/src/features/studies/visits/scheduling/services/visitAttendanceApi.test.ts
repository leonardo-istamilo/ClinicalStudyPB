import { afterEach, describe, expect, it, vi } from "vitest";
import { listRescheduleRequests, listVisitConfirmations, processRescheduleRequest } from "./visitAttendanceApi";

afterEach(() => vi.unstubAllGlobals());

describe("RF19 — contrato HTTP web (#4182)", () => {
  it.each([
    ["visit-confirmations", listVisitConfirmations],
    ["reschedule-requests", listRescheduleRequests],
  ] as const)("consulta %s com JWT, id codificado e AbortSignal", async (path, list) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const signal = new AbortController().signal;
    expect(await list("jwt", "s/1", signal)).toEqual([]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain(`/api/studies/s%2F1/${path}`);
    expect(init.method).toBe("GET");
    expect(init.headers.Authorization).toBe("Bearer jwt");
    expect(init.signal).toBe(signal);
  });

  it.each(["APROVAR", "REJEITAR"] as const)("processa %s sem alterar a data no frontend", async (decision) => {
    const result = { status: decision === "APROVAR" ? "APROVADA" : "REJEITADA" };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(result), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await processRescheduleRequest("jwt", "s/1", "r/1", decision, "  Observação  ")).toEqual(result);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/s%2F1/reschedule-requests/r%2F1/process");
    expect(init.method).toBe("PATCH");
    expect(init.headers.Authorization).toBe("Bearer jwt");
    expect(JSON.parse(init.body)).toEqual({ decision, decisionNote: "Observação" });
  });

  it("envia observação em branco como null", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await processRescheduleRequest("jwt", "s1", "r1", "APROVAR", "  ");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ decision: "APROVAR", decisionNote: null });
  });

  it.each([401, 403, 404, 409, 422, 500])("propaga HTTP %i", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(processRescheduleRequest("jwt", "s1", "r1", "APROVAR", "")).rejects.toMatchObject({ status });
  });
});
