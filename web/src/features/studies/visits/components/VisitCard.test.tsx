import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { PlannedVisit } from '../types'
import { VisitCard } from './VisitCard'

const visit: PlannedVisit = {
  id: 'v1', studyId: 's1', name: 'Visita inicial', order: 1, day: 0,
  description: 'Visita fictícia', windowBeforeDays: 1, windowAfterDays: 2,
  activities: [
    { id: 'a2', visitId: 'v1', name: 'Segunda atividade', order: 2, description: '' },
    { id: 'a1', visitId: 'v1', name: 'Primeira atividade', order: 1, description: 'Simulada' },
  ],
}

function setup(canWrite: boolean, data = visit) {
  render(<MemoryRouter><VisitCard visit={data} canWrite={canWrite} /></MemoryRouter>)
}

describe('VisitCard (RF06 / QA 3602)', () => {
  it('mostra dados, janela e atividades em ordem sem alterar a lista recebida', () => {
    setup(false)
    expect(screen.getByRole('heading', { name: 'Visita inicial' })).toBeVisible()
    expect(screen.getByText('Dia 0 · visita inicial')).toBeVisible()
    expect(screen.getByText('Janela: 1 dia(s) antes · 2 dia(s) depois')).toBeVisible()
    const items = screen.getAllByRole('listitem')
    expect(within(items[0]).getByText('Primeira atividade')).toBeVisible()
    expect(within(items[1]).getByText('Segunda atividade')).toBeVisible()
    expect(visit.activities[0].id).toBe('a2')
  })

  it('oferece os destinos corretos de criação e edição ao pesquisador', () => {
    setup(true)
    expect(screen.getByRole('link', { name: '+ Atividade' })).toHaveAttribute('href', '/studies/s1/visits/v1/activities/new')
    expect(screen.getByRole('link', { name: 'Editar visita Visita inicial' })).toHaveAttribute('href', '/studies/s1/visits/v1/edit')
    expect(screen.getByRole('link', { name: 'Editar atividade Primeira atividade' })).toHaveAttribute('href', '/studies/s1/visits/v1/activities/a1/edit')
  })

  it('não oferece ações de escrita na visualização do coordenador', () => {
    setup(false)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('apresenta visita sem atividades e omite janela zero', () => {
    setup(false, { ...visit, activities: [], windowBeforeDays: 0, windowAfterDays: 0 })
    expect(screen.getByText('Nenhuma atividade cadastrada para esta visita.')).toBeVisible()
    expect(screen.queryByText(/Janela:/)).not.toBeInTheDocument()
  })
})
