import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

// Mantem a abordagem atual do projeto: Node test + transpilacao TS.
const source = readFileSync(
  new URL("../src/features/studies/validation/StudyValidation.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const {
  validateStudyForm,
  toStudyPayload,
  studyToFormValues,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

// Contrato atual: responsibleId/participantLimit (e nao researcher/maxParticipants).
const valid = {
  title: "Estudo de teste",
  objective: "Avaliar o efeito do tratamento em adultos.",
  responsibleId: "11111111-1111-4111-8111-111111111111",
  startDate: "2026-11-01",
  endDate: "2027-11-01",
  participantLimit: "100",
};
function check(override = {}) {
  return validateStudyForm({ ...valid, ...override });
}

test("aceita estudo valido com data de termino", () => {
  assert.deepEqual(check(), {});
});

test("frontend aceita formulario sem data de termino", () => {
  assert.deepEqual(check({ endDate: "" }), {});
});

test("mensagens especificas para campos obrigatorios", () => {
  const errors = check({
    title: " ",
    objective: "",
    responsibleId: "",
    startDate: "",
    participantLimit: "",
  });
  assert.equal(errors.title, "Informe o título do estudo.");
  assert.equal(errors.objective, "Informe o objetivo do estudo.");
  assert.equal(errors.responsibleId, "Selecione o responsável pelo estudo.");
  assert.equal(errors.startDate, "Informe a data de início.");
  assert.equal(errors.participantLimit, "Informe o limite de participantes.");
});

test("rejeita titulo com menos de 3 e mais de 200 caracteres", () => {
  assert.ok(check({ title: "ab" }).title);
  assert.ok(check({ title: "a".repeat(201) }).title);
  assert.equal(check({ title: "abc" }).title, undefined);
  assert.equal(check({ title: "a".repeat(200) }).title, undefined);
});

test("rejeita objetivo com menos de 10 e mais de 2000 caracteres", () => {
  assert.ok(check({ objective: "curto" }).objective);
  assert.ok(check({ objective: "a".repeat(2001) }).objective);
  assert.equal(check({ objective: "a".repeat(10) }).objective, undefined);
  assert.equal(check({ objective: "a".repeat(2000) }).objective, undefined);
});

test("studyToFormValues transforma estudo da API em valores do formulario", () => {
  const study = {
    id: "22222222-2222-4222-8222-222222222222",
    ...valid,
    participantLimit: 100,
    responsible: { id: valid.responsibleId, name: "Dra. Maria" },
    status: "PLANEJAMENTO",
  };
  assert.deepEqual(studyToFormValues(study), valid);
});

test("rejeita termino anterior ao inicio", () => {
  assert.equal(
    check({ startDate: "2026-11-10", endDate: "2026-11-09" }).endDate,
    "A data de término não pode ser anterior à data de início.",
  );
});

test("aceita termino no mesmo dia do inicio", () => {
  assert.deepEqual(check({ startDate: "2026-11-10", endDate: "2026-11-10" }), {});
});

test("rejeita limite de participantes invalido", () => {
  for (const value of ["0", "-5", "1.5", "abc", "10001"]) {
    assert.ok(check({ participantLimit: value }).participantLimit, value);
  }
});

test("aceita limites nas bordas permitidas", () => {
  assert.deepEqual(check({ participantLimit: "1" }), {});
  assert.deepEqual(check({ participantLimit: "10000" }), {});
});

test("toStudyPayload limpa textos e converte limite", () => {
  const payload = toStudyPayload({
    ...valid,
    title: "  Estudo de teste  ",
    objective: "  Objetivo com dez ou mais caracteres.  ",
    endDate: "",
    participantLimit: "100",
  });
  assert.equal(payload.title, "Estudo de teste");
  assert.equal(payload.objective, "Objetivo com dez ou mais caracteres.");
  assert.equal(payload.endDate, "");
  assert.equal(payload.participantLimit, 100);
  assert.equal(payload.responsibleId, valid.responsibleId);
  assert.equal("status" in payload, false);
});
