import { afterEach, describe, expect, it, vi } from "vitest";
import {
  findCandidateConsent,
  getCandidateConsent,
  registerCandidateConsent,
} from "./CandidateConsentApi";

const saved = {
  id: "consent-1",
  studyId: "study-1",
  candidateId: "candidate-1",
  acceptedAt: "2026-11-08T12:00:00Z",
};
afterEach(() => vi.unstubAllGlobals());

describe("Task #3630 — contrato HTTP do consentimento RF10", () => {
  it("GET envia JWT, codifica os identificadores e devolve o aceite", async () => {
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify(saved), { status: 200 }));
    vi.stubGlobal("fetch", request);
    expect(await getCandidateConsent("jwt-teste", "study-1", "candidate-1")).toEqual(saved);
    const [url, config] = request.mock.calls[0];
    expect(url).toContain("/api/studies/study-1/candidates/candidate-1/consent");
    expect(config.method).toBe("GET");
    expect(config.headers.Authorization).toBe("Bearer jwt-teste");
    expect(config.body).toBeUndefined();
  });

  it("POST não envia body, note, decision ou registeredBy", async () => {
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify(saved), { status: 201 }));
    vi.stubGlobal("fetch", request);
    expect(await registerCandidateConsent("jwt", "study-1", "candidate-1")).toEqual(saved);
    const [url, config] = request.mock.calls[0];
    expect(url).toContain("/candidates/candidate-1/consent");
    expect(config.method).toBe("POST");
    expect(config.body).toBeUndefined();
    expect(config.headers["Content-Type"]).toBeUndefined();
  });

  it("404 no GET pode indicar nenhum consentimento para candidato já carregado", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 404 })));
    expect(await findCandidateConsent("jwt", "study-1", "candidate-1")).toBeNull();
  });

  it.each([401, 403, 500])("não transforma HTTP %s em consentimento ausente", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status })));
    await expect(findCandidateConsent("jwt", "study-1", "candidate-1"))
      .rejects.toMatchObject({ status });
  });

  it("não anuncia êxito no POST com duplicidade 409", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 409 })));
    await expect(registerCandidateConsent("jwt", "study-1", "candidate-1"))
      .rejects.toMatchObject({ status: 409 });
  });
});
