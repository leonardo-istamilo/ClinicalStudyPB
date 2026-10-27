import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { UserRoleBadge, UserStatusBadge } from './UserBadges'

describe('UserRoleBadge', () => {
  it.each([
    ['ADMIN', 'Administrador'],
    ['PESQUISADOR', 'Pesquisador'],
    ['COORDENADOR', 'Coordenador'],
    ['PARTICIPANTE', 'Participante'],
  ] as const)('mostra o rótulo do perfil %s', (role, rotulo) => {
    render(<UserRoleBadge role={role} />)
    expect(screen.getByText(rotulo)).toBeInTheDocument()
  })
})

describe('UserStatusBadge', () => {
  it('mostra "Ativo" para usuário ativo', () => {
    render(<UserStatusBadge active />)
    expect(screen.getByText('Ativo')).toBeInTheDocument()
  })

  it('mostra "Inativo" para usuário inativo', () => {
    render(<UserStatusBadge active={false} />)
    expect(screen.getByText('Inativo')).toBeInTheDocument()
  })
})
