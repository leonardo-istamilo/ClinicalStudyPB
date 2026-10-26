import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LoginPage } from './LoginPage'

function renderLogin() {
  render(<LoginPage />)
  return {
    user: userEvent.setup(),
    emailInput: screen.getByLabelText('E-mail'),
    passwordInput: screen.getByLabelText('Senha'),
    submitButton: screen.getByRole('button', { name: /entrar no sistema/i }),
  }
}

describe('LoginPage', () => {
  it('renderiza o formulário de login (smoke test)', () => {
    const { emailInput, passwordInput, submitButton } = renderLogin()

    expect(emailInput).toBeInTheDocument()
    expect(passwordInput).toBeInTheDocument()
    expect(submitButton).toBeInTheDocument()
  })

  it('mostra erro quando e-mail e senha estão vazios', async () => {
    const { user, submitButton } = renderLogin()

    await user.click(submitButton)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Preencha o e-mail e a senha para continuar.',
    )
  })

  it('mostra erro quando o e-mail é inválido', async () => {
    const { user, emailInput, passwordInput, submitButton } = renderLogin()

    await user.type(emailInput, 'email-invalido')
    await user.type(passwordInput, 'senha123')
    await user.click(submitButton)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Informe um endereço de e-mail válido.',
    )
  })

  it('aceita e-mail e senha válidos e mostra o aviso de validação', async () => {
    const { user, emailInput, passwordInput, submitButton } = renderLogin()

    await user.type(emailInput, 'pesquisador@exemplo.com')
    await user.type(passwordInput, 'senha123')
    await user.click(submitButton)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Formulário validado')
  })

  it('alterna a visibilidade da senha', async () => {
    const { user, passwordInput } = renderLogin()

    expect(passwordInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))

    expect(passwordInput).toHaveAttribute('type', 'text')
  })
})