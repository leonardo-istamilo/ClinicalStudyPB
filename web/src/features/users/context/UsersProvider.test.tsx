import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockUsers } from '../data/mockUsers'
import { UsersProvider } from './UsersProvider'
import { useUsers } from './UsersContext'

// O UsersProvider agora depende da sessão (useAuth) e do tratador de erros da API.
// Aqui testamos o modo demonstração (dados fictícios, sem chamar a API).
const { authState, handleErrorMock } = vi.hoisted(() => ({
  authState: {
    token: null as string | null,
    isDemo: true,
    isAuthenticated: false,
    user: { role: 'ADMIN' } as { role: string } | null,
  },
  handleErrorMock: vi.fn(() => 'erro de teste'),
}))

vi.mock('../../auth/context/AuthContext', () => ({ useAuth: () => authState }))
vi.mock('../../auth/hooks/useApiErrorHandler', () => ({
  useApiErrorHandler: () => handleErrorMock,
}))

function wrapper({ children }: { children: ReactNode }) {
  return <UsersProvider>{children}</UsersProvider>
}

async function renderUsers() {
  const hook = renderHook(() => useUsers(), { wrapper })
  await waitFor(() => expect(hook.result.current.loading).toBe(false))
  return hook
}

describe('UsersProvider (modo demonstração)', () => {
  beforeEach(() => {
    authState.isDemo = true
    authState.token = null
    authState.isAuthenticated = false
  })

  it('começa com os usuários fictícios', async () => {
    const { result } = await renderUsers()

    expect(result.current.users).toHaveLength(mockUsers.length)
    expect(result.current.users[0].email).toBe(mockUsers[0].email)
    expect(result.current.totalElements).toBe(mockUsers.length)
    expect(result.current.totalPages).toBe(1)
  })

  it('cria um usuário fictício ativo, com id de demonstração', async () => {
    const { result } = await renderUsers()
    type Input = Parameters<typeof result.current.createUser>[0]

    await act(async () => {
      await result.current.createUser({
        name: 'Novo Usuário',
        email: 'novo@exemplo.com',
        role: 'COORDENADOR',
        password: 'Senha@123',
      } as Input)
    })

    expect(result.current.users).toHaveLength(mockUsers.length + 1)
    const criado = result.current.users[result.current.users.length - 1]
    expect(criado.email).toBe('novo@exemplo.com')
    expect(criado.active).toBe(true)
    expect(String(criado.id)).toMatch(/^demo-/)
  })

  it('atualiza apenas o usuário informado', async () => {
    const { result } = await renderUsers()
    type Input = Parameters<typeof result.current.updateUser>[1]
    const alvo = mockUsers[1]

    await act(async () => {
      await result.current.updateUser(alvo.id as never, {
        name: 'Nome Alterado',
        role: alvo.role,
        active: false,
      } as Input)
    })

    const atualizado = result.current.users.find((user) => user.id === alvo.id)
    expect(atualizado?.name).toBe('Nome Alterado')
    expect(atualizado?.active).toBe(false)

    const outro = result.current.users.find((user) => user.id === mockUsers[0].id)
    expect(outro?.name).toBe(mockUsers[0].name)
  })

  it('não altera os dados fictícios originais', async () => {
    const { result } = await renderUsers()
    type Input = Parameters<typeof result.current.updateUser>[1]
    const nomeOriginal = mockUsers[0].name

    await act(async () => {
      await result.current.updateUser(mockUsers[0].id as never, {
        name: 'Outro Nome',
        role: mockUsers[0].role,
        active: mockUsers[0].active,
      } as Input)
    })

    expect(mockUsers[0].name).toBe(nomeOriginal)
  })

  it('findUserById acha usuário existente e devolve undefined para inexistente', async () => {
    const { result } = await renderUsers()

    const achado = await result.current.findUserById(mockUsers[0].id as never)
    const ausente = await result.current.findUserById('nao-existe' as never)

    expect(achado?.email).toBe(mockUsers[0].email)
    expect(ausente).toBeUndefined()
  })

  it('lança erro quando useUsers é usado fora do UsersProvider', () => {
    expect(() => renderHook(() => useUsers())).toThrow(
      'useUsers precisa estar dentro de UsersProvider.',
    )
  })
})
