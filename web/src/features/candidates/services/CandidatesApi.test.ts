import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiHttpError } from "../../../shared/api/apiErrors";
import { fromCandidateApi, getCandidateById, listCandidatesByStudy, postCandidate, toCandidatePayload } from "./CandidatesApi";

const response = {
  id: "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa",
  studyId: "bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb",
  code: "CAND-001",
  name: "Maria Fictícia",
  status: "CADASTRADO" as const,
  createdAt: "2026-11-05T14:00:00Z",
};
afterEach(() => vi.unstubAllGlobals());
describe("Task #3614 — contrato de candidatos RF08", () => {
  it("envia POST somente com code e name, nunca email/telefone", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(response), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const saved = await postCandidate("jwt-ficticio", response.studyId, { code: "CAND-001", name: "Maria Fictícia" });
    expect(saved).toEqual(response);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain(`/api/studies/${response.studyId}/candidates`);
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({ code: "CAND-001", name: "Maria Fictícia" });
    expect(options.headers.Authorization).toBe("Bearer jwt-ficticio");
  });
  it("lista os candidatos por estudo e sem parâmetro de paginação", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([response]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await listCandidatesByStudy("token", response.studyId);
    expect(result).toHaveLength(1);
    expect(fetchMock.mock.calls[0][0]).not.toContain("page=");
  });
  it("consulta um candidato por UUID dentro do estudo", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(response), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await getCandidateById("token", response.studyId, response.id)).toEqual(response);
    expect(fetchMock.mock.calls[0][0]).toContain(`/candidates/${response.id}`);
  });
  it("propaga 409 sem mascarar duplicidade", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "Já existe um candidato com o identificador CAND-001 neste estudo" }), { status: 409 })));
    await expect(postCandidate("token", response.studyId, { code: "CAND-001", name: "Maria" })).rejects.toMatchObject({ status: 409, kind: "validation" } as Partial<ApiHttpError>);
  });
  it("propaga 403 sem expor mensagem interna", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "detalhe técnico não autorizado" }), { status: 403 })));
    await expect(listCandidatesByStudy("token", response.studyId)).rejects.toMatchObject({ status: 403, message: expect.not.stringContaining("detalhe técnico") });
  });
  it("normaliza payload e enriquece resposta sem inventar dados de API", () => {
    expect(toCandidatePayload({ code: " cand-001 ", name: " Maria   Fictícia ", studyId: response.studyId, studyTitle: "Estudo" })).toEqual({ code: "CAND-001", name: "Maria Fictícia" });
    expect(fromCandidateApi(response, "Estudo de Teste")).toMatchObject({ ...response, studyTitle: "Estudo de Teste" });
  });
});
