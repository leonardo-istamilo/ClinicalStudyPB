import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { ActivityForm } from './ActivityForm'

function setup(overrides: Partial<React.ComponentProps<typeof ActivityForm>> = {}) {
  const onSubmit = vi.fn()
  render(<MemoryRouter><ActivityForm initialValues={{ name: '', order: '', description: '' }}
    submitLabel="Salvar atividade" cancelTo="/studies/s1/visits" submitting={false}
    requestError={null} onSubmit={onSubmit} {...overrides} /></MemoryRouter>)
  return { onSubmit, user: userEvent.setup() }
}

describe('ActivityForm (RF06 / QA 3602)', () => {
  it('impede nome em branco e direciona o foco para o campo inválido', async () => {
    const { onSubmit, user } = setup()
    await user.type(screen.getByLabelText(/Nome da atividade/), '   ')
    await user.click(screen.getByRole('button', { name: 'Salvar atividade' }))
    expect(screen.getByLabelText(/Nome da atividade/)).toHaveFocus()
    expect(screen.getByLabelText(/Nome da atividade/)).toHaveAttribute('aria-invalid', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('envia atividade válida sem exigir ordem ou descrição', async () => {
    const { onSubmit, user } = setup()
    await user.type(screen.getByLabelText(/Nome da atividade/), 'Aferir pressão fictícia')
    await user.click(screen.getByRole('button', { name: 'Salvar atividade' }))
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ name: 'Aferir pressão fictícia', order: '', description: '' })
  })

  it('preserva valores de edição e apresenta erro retornado pela API', () => {
    setup({ initialValues: { name: 'Coleta', order: '2', description: 'Simulada' }, requestError: 'Atividade não encontrada' })
    expect(screen.getByLabelText(/Nome da atividade/)).toHaveValue('Coleta')
    expect(screen.getByLabelText('Ordem')).toHaveValue(2)
    expect(screen.getByLabelText('Descrição')).toHaveValue('Simulada')
    expect(screen.getByText('Atividade não encontrada')).toBeVisible()
  })

  it('impede novo clique durante salvamento', async () => {
    const { onSubmit, user } = setup({ submitting: true })
    const submit = screen.getByRole('button', { name: 'Salvando...' })
    expect(submit).toBeDisabled()
    await user.click(submit)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
