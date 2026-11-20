import { afterEach, describe, expect, it, vi } from "vitest";
import type { ScheduledVisit } from "../types";
import { listScheduledVisits, patchScheduledVisitStatus, postScheduledVisit } from "./scheduledVisitsApi";

const scheduled: ScheduledVisit = {
  id: "sv-1",
  studyId: "study-1",
  includedParticipantId: "inc-1",
  plannedVisitId: "visit-1",
  plannedVisitName: "Triagem",
  scheduledAt: "2099-01-10T12:30:00Z",
  status: "AGENDADA",
  createdAt: "2026-11-17T10:00:00Z",
};

afterEach(() => vi.unstubAllGlobals());

describe("Task #3841 — contrato HTTP do RF12", () => {
  it("GET lista os agendamentos do estudo com o token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([scheduled]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await listScheduledVisits("jwt", "study-1")).toEqual([scheduled]);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/scheduled-visits");
    expect(config.method).toBe("GET");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(config.body).toBeUndefined();
  });

  it("POST envia exatamente participante, visita prevista e data/hora", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(scheduled), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const input = {
      includedParticipantId: "inc-1",
      plannedVisitId: "visit-1",
      scheduledAt: "2099-01-10T12:30:00.000Z",
    };
    expect(await postScheduledVisit("jwt", "study-1", input)).toEqual(scheduled);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/scheduled-visits");
    expect(config.method).toBe("POST");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(JSON.parse(config.body)).toEqual(input);
  });

  it("codifica o id do estudo na URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await listScheduledVisits("jwt", "a/b");
    expect(fetchMock.mock.calls[0][0]).toContain("/api/studies/a%2Fb/scheduled-visits");
  });

  it("lista vazia é válida e não significa erro", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("[]", { status: 200 })));
    await expect(listScheduledVisits("jwt", "study-1")).resolves.toEqual([]);
  });

  it.each([401, 403, 404, 500])("GET HTTP %i não é tratado como lista vazia", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(listScheduledVisits("jwt", "study-1")).rejects.toMatchObject({ status });
  });

  it("POST 409 (duplicado) preserva a mensagem do backend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Participante já agendado para esta visita." }), { status: 409 }),
      ),
    );
    await expect(
      postScheduledVisit("jwt", "study-1", {
        includedParticipantId: "inc-1",
        plannedVisitId: "visit-1",
        scheduledAt: "2099-01-10T12:30:00.000Z",
      }),
    ).rejects.toMatchObject({ status: 409, message: "Participante já agendado para esta visita." });
  });

  it("PATCH registra a situação enviando apenas o novo status", async () => {
    const realized = { ...scheduled, status: "REALIZADA" };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(realized), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await patchScheduledVisitStatus("jwt", "study-1", "sv-1", "REALIZADA")).toEqual(realized);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/scheduled-visits/sv-1/status");
    expect(config.method).toBe("PATCH");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(JSON.parse(config.body)).toEqual({ status: "REALIZADA" });
  });

  it("PATCH codifica os ids na URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(scheduled), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await patchScheduledVisitStatus("jwt", "a/b", "c/d", "AUSENTE");
    expect(fetchMock.mock.calls[0][0]).toContain("/api/studies/a%2Fb/scheduled-visits/c%2Fd/status");
  });

  it("PATCH 409 (transição não permitida) preserva a mensagem do backend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Transição de situação não permitida." }), { status: 409 }),
      ),
    );
    await expect(patchScheduledVisitStatus("jwt", "study-1", "sv-1", "CANCELADA")).rejects.toMatchObject({
      status: 409,
      message: "Transição de situação não permitida.",
    });
  });

  it.each([400, 401, 403, 404, 500])("PATCH HTTP %i vira erro", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(patchScheduledVisitStatus("jwt", "study-1", "sv-1", "REALIZADA")).rejects.toMatchObject({ status });
  });
});
