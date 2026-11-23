import { afterEach, describe, expect, it, vi } from "vitest";
import { postWithdrawal, type WithdrawalResponse } from "./withdrawalApi";

const response: WithdrawalResponse = {
  participantId: "inc-1",
  studyId: "study-1",
  withdrawnAt: "2026-11-20T15:00:00Z",
  reason: null,
  registeredById: "user-1",
  cancelledVisits: 2,
};

afterEach(() => vi.unstubAllGlobals());

describe("Task #3854 — contrato HTTP do RF16", () => {
  it("POST registra a retirada do participante, sem corpo, com o token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(response), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await postWithdrawal("jwt", "study-1", "inc-1")).toEqual(response);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/included-participants/inc-1/withdrawal");
    expect(config.method).toBe("POST");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(config.body).toBeUndefined();
  });

  it("codifica os ids na URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(response), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    await postWithdrawal("jwt", "a/b", "c/d");
    expect(fetchMock.mock.calls[0][0]).toContain(
      "/api/studies/a%2Fb/included-participants/c%2Fd/withdrawal",
    );
  });

  it("409 (já retirado) preserva a mensagem do backend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "O participante já foi retirado do estudo" }), { status: 409 }),
      ),
    );
    await expect(postWithdrawal("jwt", "study-1", "inc-1")).rejects.toMatchObject({
      status: 409,
      message: "O participante já foi retirado do estudo",
    });
  });

  it.each([400, 401, 403, 404, 500])("HTTP %i vira erro, não sucesso", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(postWithdrawal("jwt", "study-1", "inc-1")).rejects.toMatchObject({ status });
  });
});
