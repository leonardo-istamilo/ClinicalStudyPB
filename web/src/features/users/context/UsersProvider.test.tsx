import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { mockUsers } from '../data/mockUsers'
import { UsersProvider } from './UsersProvider'
import { useUsers } from './UsersContext'

function wrapper({ children }: { children: ReactNode }) {
  return <UsersProvider>{children}</UsersProvider>
}

describe('UsersProvider', () => {
  it('começa com os usuários fictícios', () => {
    const { result } = renderHook(() => useUsers(), { wrapper })

    expect(result.current.users).toHaveLength(mockUsers.length)
    expect(result.current.users[0].email).toBe(mockUsers[0].email)
  })

  it('cria um usuário com o próximo id disponível', () => {
    const { result } = renderHook(() => useUsers(), { wrapper })
    const maiorId = Math.max(...mockUsers.map((user) => user.id))

    act(() => {
      result.current.createUser({
        name: 'Novo Usuário',
        email: 'novo@exemplo.com',
        role: 'COORDENADOR',
        active: true,
      })
    })

    expect(result.current.users).toHaveLength(mockUsers.length + 1)
    const criado = result.current.users[result.current.users.length - 1]
    expect(criado.id).toBe(maiorId + 1)
    expect(criado.email).toBe('novo@exemplo.com')
  })

  it('atualiza apenas o usuário informado', () => {
    const { result } = renderHook(() => useUsers(), { wrapper })
    const alvo = mockUsers[1]

    act(() => {
      result.current.updateUser(alvo.id, {
        name: 'Nome Alterado',
        email: alvo.email,
        role: alvo.role,
        active: false,
      })
    })

    const atualizado = result.current.users.find((user) => user.id === alvo.id)
    expect(atualizado?.name).toBe('Nome Alterado')
    expect(atualizado?.active).toBe(false)

    const outro = result.current.users.find((user) => user.id === mockUsers[0].id)
    expect(outro?.name).toBe(mockUsers[0].name)
  })

  it('não altera os dados fictícios originais', () => {
    const { result } = renderHook(() => useUsers(), { wrapper })
    const nomeOriginal = mockUsers[0].name

    act(() => {
      result.current.updateUser(mockUsers[0].id, {
        name: 'Outro Nome',
        email: mockUsers[0].email,
        role: mockUsers[0].role,
        active: mockUsers[0].active,
      })
    })

    expect(mockUsers[0].name).toBe(nomeOriginal)
  })

  it('lança erro quando useUsers é usado fora do UsersProvider', () => {
    expect(() => renderHook(() => useUsers())).toThrow(
      'useUsers precisa estar dentro de UsersProvider.',
    )
  })
})
