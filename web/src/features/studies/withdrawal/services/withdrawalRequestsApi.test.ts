import { afterEach, describe, expect, it, vi } from "vitest";
import { listWithdrawalRequests, processWithdrawalRequest } from "./withdrawalRequestsApi";

afterEach(() => vi.unstubAllGlobals());

describe("RF20 / #4194 — contrato HTTP", () => {
  it("lista solicitações do estudo com JWT, URL codificada e AbortSignal", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("[]"));
    vi.stubGlobal("fetch", fetchMock);
    const { signal } = new AbortController();
    expect(await listWithdrawalRequests("jwt", "study/1", signal)).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/api/studies/study%2F1/withdrawal-requests"), expect.objectContaining({ method: "GET", signal, headers: expect.objectContaining({ Authorization: "Bearer jwt" }) }));
  });

  it.each(["APROVAR", "REJEITAR"] as const)("envia decisão %s com PATCH", async (decision) => {
    const payload = { id: "request/1", status: decision === "APROVAR" ? "EFETIVADA" : "REJEITADA" };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(payload)));
    vi.stubGlobal("fetch", fetchMock);
    expect(await processWithdrawalRequest("jwt", "study/1", "request/1", decision)).toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/api/studies/study%2F1/withdrawal-requests/request%2F1/process"), expect.objectContaining({ method: "PATCH", body: JSON.stringify({ decision }), headers: expect.objectContaining({ Authorization: "Bearer jwt", "Content-Type": "application/json" }) }));
  });

  it.each([400, 401, 403, 404, 409, 500])("HTTP %i não é sucesso", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "Falha" }), { status })));
    await expect(processWithdrawalRequest("jwt", "study", "request", "APROVAR")).rejects.toMatchObject({ status });
  });
});
