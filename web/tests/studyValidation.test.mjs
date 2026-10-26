import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

// Mesmo executor do teste de usuários: node:test + transpilação com TypeScript.
const source = readFileSync(
  new URL('../src/features/studies/validation/studyValidation.ts', import.meta.url),
  'utf8',
)
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const { validateStudyForm, toStudyPayload } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
)

const valid = {
  title: 'Estudo de teste',
  objective: 'Avaliar o efeito do tratamento em adultos.',
  researcher: 'Dra. Maria Souza',
  startDate: '2026-11-01',
  endDate: '2027-11-01',
  maxParticipants: '100',
}
function check(override = {}) {
  return validateStudyForm({ ...valid, ...override })
}

test('aceita estudo válido com data de término', () => {
  assert.deepEqual(check(), {})
})
test('aceita estudo válido sem data de término', () => {
  assert.deepEqual(check({ endDate: '' }), {})
})
test('mensagens específicas para campos obrigatórios', () => {
  const errors = check({
    title: ' ',
    objective: '',
    researcher: ' ',
    startDate: '',
    maxParticipants: '',
  })
  assert.equal(errors.title, 'Informe o título do estudo.')
  assert.equal(errors.objective, 'Informe o objetivo do estudo.')
  assert.equal(errors.researcher, 'Informe o responsável pelo estudo.')
  assert.equal(errors.startDate, 'Informe a data de início.')
  assert.equal(errors.maxParticipants, 'Informe o limite de participantes.')
})
test('rejeita título com menos de 3 e mais de 120 caracteres', () => {
  assert.ok(check({ title: 'ab' }).title)
  assert.ok(check({ title: 'a'.repeat(121) }).title)
  assert.equal(check({ title: 'abc' }).title, undefined)
  assert.equal(check({ title: 'a'.repeat(120) }).title, undefined)
})
test('rejeita objetivo com menos de 10 e mais de 500 caracteres', () => {
  assert.ok(check({ objective: 'curto' }).objective)
  assert.ok(check({ objective: 'a'.repeat(501) }).objective)
  assert.equal(check({ objective: 'a'.repeat(10) }).objective, undefined)
  assert.equal(check({ objective: 'a'.repeat(500) }).objective, undefined)
})
test('rejeita responsável com mais de 100 caracteres', () => {
  assert.ok(check({ researcher: 'a'.repeat(101) }).researcher)
})
test('rejeita término anterior ao início', () => {
  assert.equal(
    check({ startDate: '2026-11-10', endDate: '2026-11-09' }).endDate,
    'A data de término não pode ser anterior à data de início.',
  )
})
test('aceita término no mesmo dia do início', () => {
  assert.deepEqual(check({ startDate: '2026-11-10', endDate: '2026-11-10' }), {})
})
test('rejeita limite de participantes inválido', () => {
  for (const value of ['0', '-5', '1.5', 'abc', '10001']) {
    assert.ok(check({ maxParticipants: value }).maxParticipants, value)
  }
})
test('aceita limites nas bordas permitidas', () => {
  assert.deepEqual(check({ maxParticipants: '1' }), {})
  assert.deepEqual(check({ maxParticipants: '10000' }), {})
})
test('toStudyPayload remove espaços e converte os tipos', () => {
  const payload = toStudyPayload({
    ...valid,
    title: '  Estudo de teste  ',
    endDate: '',
    maxParticipants: '100',
  })
  assert.equal(payload.title, 'Estudo de teste')
  assert.equal(payload.endDate, null)
  assert.equal(payload.maxParticipants, 100)
  assert.equal('status' in payload, false)
})
