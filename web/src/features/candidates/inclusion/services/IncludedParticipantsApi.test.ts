import { afterEach, describe, expect, it, vi } from "vitest";
import {
  includeCandidate,
  listIncludedParticipants,
  type IncludedParticipantResponse,
} from "./IncludedParticipantsApi";

const participant: IncludedParticipantResponse = {
  id: "inclusion-1",
  studyId: "study-1",
  candidateId: "candidate-1",
  includedAt: "2026-11-08T18:00:00Z",
};

afterEach(() => vi.unstubAllGlobals());

describe("Task #3639 — contrato HTTP RF11", () => {
  it("GET lista incluídos do estudo, sem inventar endpoint por candidato", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([participant]), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    expect(await listIncludedParticipants("jwt", "study-1")).toEqual([participant]);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/included-participants");
    expect(config.method).toBe("GET");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(config.body).toBeUndefined();
  });

  it("POST inclui o candidato sem body e devolve registro persistido", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(participant), { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    expect(await includeCandidate("jwt", "study-1", "candidate-1")).toEqual(participant);
    const [url, config] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/candidates/candidate-1/inclusion");
    expect(config.method).toBe("POST");
    expect(config.headers.Authorization).toBe("Bearer jwt");
    expect(config.body).toBeUndefined();
    expect(config.headers["Content-Type"]).toBeUndefined();
  });

  it("lista vazia é válida e não significa erro", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response("[]", { status: 200 }),
    ));
    await expect(listIncludedParticipants("jwt", "study-1")).resolves.toEqual([]);
  });

  it.each([401, 403, 404, 500])("GET HTTP %i não pode ser tratado como lista vazia", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(null, { status }),
    ));
    await expect(listIncludedParticipants("jwt", "study-1"))
      .rejects.toMatchObject({ status });
  });

  it.each([400, 401, 403, 404, 409, 422, 500])(
    "POST HTTP %i nunca confirma inclusão",
    async (status) => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
        new Response(null, { status }),
      ));
      await expect(includeCandidate("jwt", "study-1", "candidate-1"))
        .rejects.toMatchObject({ status });
    },
  );

  it("codifica identificadores recebidos sem modificar a rota", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await listIncludedParticipants("jwt", "study / 1");
    expect(fetchMock.mock.calls[0][0]).toContain("study%20%2F%201/included-participants");
  });
});
