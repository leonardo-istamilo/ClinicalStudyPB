import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

// Executa funções dos serviços usando um cliente HTTP substituto.
// Não exige que a API esteja online: não são testes de integração real.
async function moduleWithFakeApi(url) {
  let source = readFileSync(url, 'utf8')
  source = source.replace(/import\s+\{\s*apiRequest\s*\}\s+from\s+['"][^'"]+['"];?/, 'const apiRequest = globalThis.__captureApiRequest;')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  })
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}

const calls = []
globalThis.__captureApiRequest = async (path, options) => {
  calls.push({ path, options })
  return { content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 }
}
const usersApi = await moduleWithFakeApi(new URL('../src/features/users/services/usersApi.ts', import.meta.url))
const authApi = await moduleWithFakeApi(new URL('../src/features/auth/services/authApi.ts', import.meta.url))

test('listagem usa GET e paginação sem sort JSON', async () => {
  await usersApi.listUsers('jwt-teste', 0, 10)
  assert.equal(calls.at(-1).path, '/api/users?page=0&size=10')
  assert.equal(calls.at(-1).options.token, 'jwt-teste')
})
test('cadastro envia exatamente os campos aceitos no backend', async () => {
  const body = { name: 'João Teste', email: 'joao@exemplo.com', password: 'Teste@123', role: 'PESQUISADOR' }
  await usersApi.postUser('jwt-teste', body)
  assert.equal(calls.at(-1).path, '/api/users')
  assert.equal(calls.at(-1).options.method, 'POST')
  assert.deepEqual(calls.at(-1).options.body, body)
})
test('edição envia UUID e não tenta enviar e-mail', async () => {
  await usersApi.putUser('jwt-teste', 'uuid-teste', { name: 'Novo Nome', role: 'ADMIN', active: true })
  assert.equal(calls.at(-1).path, '/api/users/uuid-teste')
  assert.equal(calls.at(-1).options.method, 'PUT')
  assert.equal('email' in calls.at(-1).options.body, false)
})
test('login envia email e senha para o endpoint correto', async () => {
  await authApi.loginWithApi('admin@exemplo.com', 'Senha@123')
  assert.equal(calls.at(-1).path, '/api/auth/login')
  assert.deepEqual(calls.at(-1).options.body, { email: 'admin@exemplo.com', password: 'Senha@123' })
})
test('confirma token consultando /api/auth/me', async () => {
  await authApi.fetchCurrentUser('jwt-teste')
  assert.equal(calls.at(-1).path, '/api/auth/me')
  assert.equal(calls.at(-1).options.token, 'jwt-teste')
})
