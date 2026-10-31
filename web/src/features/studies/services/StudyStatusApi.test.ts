import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiHttpError } from "../../../shared/api/apiErrors";
import { patchStudyStatus } from "./StudyStatusApi";

const updated = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Teste RF07",
  objective: "Descrição",
  responsible: { id: "22222222-2222-4222-8222-222222222222", name: "Pesquisador" },
  startDate: "2026-11-01",
  endDate: "2027-01-01",
  participantLimit: 20,
  status: "RECRUTAMENTO",
};

afterEach(() => vi.unstubAllGlobals());

describe("RF07: contrato HTTP de mudança de estado", () => {
  it("envia PATCH com bearer token e corpo {status}, aplicando a resposta", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(updated), {
      status: 200, headers: { "Content-Type": "application/json" },
    }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(patchStudyStatus("token-teste", updated.id, "RECRUTAMENTO"))
      .resolves.toEqual(updated);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain(`/api/studies/${updated.id}/status`);
    expect(options.method).toBe("PATCH");
    expect(options.headers.Authorization).toBe("Bearer token-teste");
    expect(JSON.parse(options.body)).toEqual({ status: "RECRUTAMENTO" });
  });

  it("rejeita 409 do backend e preserva mensagem de transição inválida", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ message: "Transição não permitida" }),
      { status: 409, headers: { "Content-Type": "application/json" } },
    )));
    await expect(patchStudyStatus("token", updated.id, "ENCERRADO"))
      .rejects.toMatchObject({ status: 409, message: "Transição não permitida" } satisfies Partial<ApiHttpError>);
  });
});
