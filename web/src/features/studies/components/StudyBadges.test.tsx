import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StudyStatusBadge } from './StudyBadges'

describe('StudyStatusBadge', () => {
  it.each([
    ['PLANEJAMENTO', 'Planejamento'],
    ['RECRUTAMENTO', 'Recrutamento'],
    ['EXECUCAO', 'Execução'],
    ['ENCERRADO', 'Encerrado'],
  ] as const)('mostra o rótulo de %s', (status, rotulo) => {
    render(<StudyStatusBadge status={status} />)
    expect(screen.getByText(rotulo)).toBeInTheDocument()
  })
})
