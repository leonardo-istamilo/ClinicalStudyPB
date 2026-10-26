import test from "node:test";
import assert from "node:assert/strict";
import {
  ApiHttpError, getApiErrorKind, apiErrorFromResponse,
  assertApiResponse, getErrorMessage, getLoginErrorMessage,
} from "../src/shared/api/apiErrors.ts";

const fakeResponse = (status, body) => new Response(
  body === undefined ? null : JSON.stringify(body),
  { status, headers: { "Content-Type": "application/json" } },
);

test("401 classificado como unauthorized", () => {
  assert.equal(getApiErrorKind(401), "unauthorized");
});
test("403 classificado como forbidden", () => {
  assert.equal(getApiErrorKind(403), "forbidden");
});
test("500 classificado como server", () => {
  assert.equal(getApiErrorKind(500), "server");
});
test("400 e 422 classificados como validacao", () => {
  assert.equal(getApiErrorKind(400), "validation");
  assert.equal(getApiErrorKind(422), "validation");
});
test("401 retorna mensagem segura e nao expõe payload interno", async () => {
  const error = await apiErrorFromResponse(fakeResponse(401, { message: "token secreto xxx" }));
  assert.equal(error.status, 401);
  assert.equal(error.kind, "unauthorized");
  assert.doesNotMatch(error.message, /secreto/);
});
test("403 retorna acesso negado sem mensagem crua do servidor", async () => {
  const error = await apiErrorFromResponse(fakeResponse(403, { message: "dados confidenciais" }));
  assert.equal(error.status, 403);
  assert.match(error.message, /permissão/);
  assert.doesNotMatch(error.message, /confidenciais/);
});
test("500 oculta mensagem interna", async () => {
  const error = await apiErrorFromResponse(fakeResponse(500, { message: "SQL password=123" }));
  assert.doesNotMatch(error.message, /password/);
});
test("422 admite mensagem de validacao do backend", async () => {
  const error = await apiErrorFromResponse(fakeResponse(422, { message: "Nome obrigatório." }));
  assert.equal(error.message, "Nome obrigatório.");
});
test("corpo HTML nao quebra o parser", async () => {
  const error = await apiErrorFromResponse(new Response("<html>error</html>", { status: 403 }));
  assert.equal(error.kind, "forbidden");
});
test("corpo vazio nao quebra o parser", async () => {
  const error = await apiErrorFromResponse(new Response(null, { status: 401 }));
  assert.equal(error.kind, "unauthorized");
});
test("assertApiResponse aceita status de sucesso", async () => {
  const response = new Response(JSON.stringify({ ok: true }), { status: 200 });
  assert.equal(await assertApiResponse(response), response);
});
test("assertApiResponse lanca ApiHttpError para 403", async () => {
  await assert.rejects(
    assertApiResponse(fakeResponse(403, {})),
    (error) => error instanceof ApiHttpError && error.status === 403,
  );
});
test("401 no login devolve credenciais invalidas", () => {
  assert.equal(getLoginErrorMessage(new ApiHttpError(401, "erro")), "E-mail ou senha inválidos.");
});
test("erro de rede tem mensagem orientativa", () => {
  assert.match(getErrorMessage(new TypeError("fetch failed")), /conexão/);
});
