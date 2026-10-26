import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

// O projeto ainda não configurou Vitest/Jest. Este teste usa o executor
// nativo do Node e o TypeScript que já é dependência de desenvolvimento.
const source = readFileSync(
  new URL('../src/features/users/validation/userValidation.ts', import.meta.url),
  'utf8',
)
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const { validateUserForm } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
)

const users = [
  { id: "demo-1", name: 'Mariana Costa', email: 'mariana@exemplo.com', role: 'ADMIN', active: true },
  { id: "demo-2", name: 'Carlos Almeida', email: 'carlos@exemplo.com', role: 'PESQUISADOR', active: true },
]
const valid = {
  name: 'João Teste',
  email: 'joao@exemplo.com',
  role: 'PESQUISADOR',
  active: true,
  password: 'Ficticia123',
}
function check(override = {}, mode = 'create', editingId) {
  return validateUserForm({ ...valid, ...override }, users, mode, editingId)
}

test('aceita cadastro válido e normaliza nome e e-mail', () => {
  const result = check({ name: '  João   Teste ', email: ' JOAO@EXEMPLO.COM ' })
  assert.deepEqual(result.errors, {})
  assert.equal(result.normalizedName, 'João Teste')
  assert.equal(result.normalizedEmail, 'joao@exemplo.com')
})
test('mensagens específicas para campos obrigatórios', () => {
  const { errors } = check({ name: ' ', email: ' ', role: '', password: '' })
  assert.equal(errors.name, 'Informe o nome completo.')
  assert.equal(errors.email, 'Informe o e-mail.')
  assert.equal(errors.role, 'Selecione um perfil de acesso.')
  assert.equal(errors.password, 'Informe uma senha.')
})
test('rejeita nomes de 2 e mais de 150 caracteres', () => {
  assert.ok(check({ name: 'Jo' }).errors.name)
  assert.ok(check({ name: 'a'.repeat(151) }).errors.name)
})
test('rejeita e-mail inválido e maior do que 180 caracteres', () => {
  assert.ok(check({ email: 'invalido' }).errors.email)
  assert.ok(check({ email: `${'a'.repeat(172)}@teste.com` }).errors.email)
})
test('rejeita e-mail duplicado sem diferenciar maiúsculas ou espaços', () => {
  assert.equal(
    check({ email: ' MARIANA@EXEMPLO.COM ' }).errors.email,
    'Já existe um usuário com este e-mail.',
  )
})
test('permite manter o próprio e-mail na edição', () => {
  assert.deepEqual(
    check({ email: 'MARIANA@EXEMPLO.COM', password: '' }, 'edit', 'demo-1').errors,
    {},
  )
})
test('e-mail não é atualizado na edição pelo backend', () => {
  assert.equal(check({ email: 'carlos@exemplo.com' }, 'edit', 'demo-1').errors.email, undefined)
})
test('rejeita perfil desconhecido mesmo vindo de valor adulterado', () => {
  assert.ok(check({ role: 'INVALIDO' }).errors.role)
})
test('exige 8 a 72 caracteres na senha do cadastro', () => {
  assert.ok(check({ password: 'abc' }).errors.password)
})
test('na edição a troca de senha é opcional', () => {
  assert.deepEqual(check({ password: '' }, 'edit', 'demo-1').errors, {})
})
test('status inativo é permitido', () => {
  assert.deepEqual(check({ active: false }).errors, {})
})

test('rejeita alteração de senha curta na edição', () => {
  assert.ok(check({ password: '1234' }, 'edit', 'demo-1').errors.password)
})
