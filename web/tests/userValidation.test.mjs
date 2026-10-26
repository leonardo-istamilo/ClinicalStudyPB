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
  { id: 1, name: 'Mariana Costa', email: 'mariana@exemplo.com', role: 'ADMIN', active: true },
  { id: 2, name: 'Carlos Almeida', email: 'carlos@exemplo.com', role: 'PESQUISADOR', active: true },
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
  assert.equal(errors.password, 'Informe uma senha demonstrativa.')
})
test('rejeita nomes de 2 e mais de 80 caracteres', () => {
  assert.ok(check({ name: 'Jo' }).errors.name)
  assert.ok(check({ name: 'a'.repeat(81) }).errors.name)
})
test('rejeita e-mail inválido e maior do que 120 caracteres', () => {
  assert.ok(check({ email: 'invalido' }).errors.email)
  assert.ok(check({ email: `${'a'.repeat(112)}@teste.com` }).errors.email)
})
test('rejeita e-mail duplicado sem diferenciar maiúsculas ou espaços', () => {
  assert.equal(
    check({ email: ' MARIANA@EXEMPLO.COM ' }).errors.email,
    'Já existe um usuário com este e-mail.',
  )
})
test('permite manter o próprio e-mail na edição', () => {
  assert.deepEqual(
    check({ email: 'MARIANA@EXEMPLO.COM', password: '' }, 'edit', 1).errors,
    {},
  )
})
test('impede e-mail de outro usuário durante edição', () => {
  assert.ok(check({ email: 'carlos@exemplo.com' }, 'edit', 1).errors.email)
})
test('rejeita perfil desconhecido mesmo vindo de valor adulterado', () => {
  assert.ok(check({ role: 'INVALIDO' }).errors.role)
})
test('exige pelo menos seis caracteres na senha fictícia do cadastro', () => {
  assert.ok(check({ password: 'abc' }).errors.password)
})
test('na edição não exige senha, pois a tela não edita senhas', () => {
  assert.deepEqual(check({ password: '' }, 'edit', 1).errors, {})
})
test('status inativo é permitido', () => {
  assert.deepEqual(check({ active: false }).errors, {})
})
