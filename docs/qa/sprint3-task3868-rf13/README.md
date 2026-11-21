# QA — RF13 — Situação das visitas

## 1. Identificação

- **PBI:** #3831 — PBI 21 — RF13
- **Task:** #3868
- **Responsável:** Raiff Telecio
- **Sprint:** 3
- **Data:** 21/11/2026
- **Branch:** tests/rf13-transicoes-permissoes-3868

## 2. Objetivo

Validar o registro de realização, ausência e cancelamento de
visitas agendadas, incluindo as regras de transição, o controle
de acesso por perfil, a persistência dos dados e o histórico
das alterações.

## 3. Ambiente

- Java 21 e Spring Boot
- PostgreSQL 16 via Docker
- React, TypeScript e Vite
- API REST com autenticação JWT
- Dados exclusivamente fictícios

## 4. Regras de negócio

Uma visita inicialmente AGENDADA pode assumir uma das
seguintes situações:

- REALIZADA;
- AUSENTE;
- CANCELADA.

Os estados finais não permitem novas transições.

O coordenador possui permissão para registrar as situações.
O pesquisador possui permissão de consulta.

## 5. Testes automatizados

| Verificação | Resultado |
|---|---|
| ScheduledVisitStatusTest | Aprovado |
| ScheduledVisitStatusServiceTest | Aprovado |
| ScheduledVisitStatusApiTest | Aprovado |
| VisitStatusHistoryTest | Aprovado |
| Maven clean verify | Aprovado |
| Vitest — Visitas e agendamentos | Aprovado |
| npm test | Aprovado |
| ESLint | Aprovado |
| Build web | Aprovado |

## 6. Testes funcionais

| ID | Cenário | Resultado esperado | Resultado |
|---|---|---|---|
| CT01 | Registrar realização | REALIZADA | Aprovado |
| CT02 | Registrar ausência | AUSENTE | Aprovado |
| CT03 | Registrar cancelamento | CANCELADA | Aprovado |
| CT04 | Desistir da confirmação | Situação inalterada | Aprovado |
| CT05 | Atualizar a página | Persistência das situações | Aprovado |
| CT06 | Consulta pelo pesquisador | Sem ações de alteração | Aprovado |
| CT07 | Acesso indevido | Acesso negado | Aprovado |
| CT08 | Transições inválidas | HTTP 409 | Aprovado |
| CT09 | Perfis não autorizados | HTTP 403 | Aprovado |
| CT10 | Ausência de autenticação | HTTP 401 | Aprovado |
| CT11 | Situação inexistente | HTTP 400 | Aprovado |
| CT12 | Agendamento inexistente | HTTP 404 | Aprovado |
| CT13 | Histórico das transições | Registros corretos | Aprovado |

## 7. Evidências

### Testes automatizados

- [Testes backend RF13](capturas/01-backend-testes-rf13.png)
- [Maven verify](capturas/02-backend-verify.png)
- [Testes web RF13](capturas/03-web-testes-rf13.png)
- [Validação geral web](capturas/04-web-validacao-geral.png)

### Fluxos funcionais

- [Realização](capturas/05-rf13-realizacao-sucesso.png)
- [Ausência](capturas/06-rf13-ausencia-sucesso.png)
- [Cancelamento](capturas/07-rf13-cancelamento-sucesso.png)
- [Desistência da confirmação](capturas/08-rf13-confirmacao-cancelada.png)
- [Persistência](capturas/09-rf13-persistencia.png)

### Permissões e regras de negócio

- [Permissão do pesquisador](capturas/10-rf13-permissao-pesquisador.png)
- [Acesso negado](capturas/11-rf13-acesso-negado.png)
- [Transições inválidas](capturas/12-rf13-transicoes-invalidas.png)
- [Permissões da API](capturas/13-rf13-permissoes-api.png)
- [Histórico das transições](capturas/14-rf13-historico-transicoes.png)

## 8. Defeitos e observações

Registrar eventuais inconsistências identificadas durante os
testes, incluindo passos para reprodução, resultado esperado,
resultado observado e Issue relacionada.

## 9. Conclusão

A validação do RF13 confirmou o funcionamento do registro de realização, ausência e cancelamento das visitas, incluindo persistência, controle de acesso por perfil, bloqueio de transições inválidas e manutenção do histórico. Os testes automatizados e funcionais foram executados e as evidências encontram-se registradas neste documento.
