import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { emptyVisitForm } from '../validation/VisitValidation'
import { VisitForm } from './VisitForm'

function setup(overrides: Partial<React.ComponentProps<typeof VisitForm>> = {}) {
  const onSubmit = vi.fn()
  render(<MemoryRouter><VisitForm initialValues={emptyVisitForm} submitLabel="Salvar visita"
    cancelTo="/studies/s1/visits" submitting={false} requestError={null}
    onSubmit={onSubmit} {...overrides} /></MemoryRouter>)
  return { onSubmit, user: userEvent.setup() }
}

describe('VisitForm (RF06 / QA 3602)', () => {
  it('bloqueia envio vazio, associa o erro ao campo e foca o primeiro inválido', async () => {
    const { onSubmit, user } = setup()
    await user.click(screen.getByRole('button', { name: 'Salvar visita' }))
    const name = screen.getByLabelText(/Nome da visita/)
    expect(name).toHaveFocus()
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAttribute('aria-describedby', 'name-error')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('envia valores preenchidos, aceita dia zero e ordem opcional', async () => {
    const { onSubmit, user } = setup()
    await user.type(screen.getByLabelText(/Nome da visita/), 'Visita inicial')
    await user.type(screen.getByLabelText(/Dia previsto/), '0')
    await user.click(screen.getByRole('button', { name: 'Salvar visita' }))
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ ...emptyVisitForm, name: 'Visita inicial', day: '0' })
  })

  it('rejeita dia e tolerância negativos antes de chamar o serviço', async () => {
    const { onSubmit, user } = setup({ initialValues: { ...emptyVisitForm, name: 'Visita', day: '1' } })
    fireEvent.change(screen.getByLabelText(/Dia previsto/), { target: { value: '-1' } })
    fireEvent.change(screen.getByLabelText(/Tolerância antes/), { target: { value: '-1' } })
    await user.click(screen.getByRole('button', { name: 'Salvar visita' }))
    expect(screen.getByLabelText(/Dia previsto/)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(/Tolerância antes/)).toHaveAttribute('aria-invalid', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('mostra erro da API, desabilita envio enquanto salva e mantém cancelar', async () => {
    const { onSubmit, user } = setup({ submitting: true, requestError: 'Ordem já utilizada' })
    expect(screen.getByText('Ordem já utilizada')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '/studies/s1/visits')
    const submit = screen.getByRole('button', { name: 'Salvando...' })
    expect(submit).toBeDisabled()
    await user.click(submit)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
