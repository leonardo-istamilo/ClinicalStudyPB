
# QA — RF12 — Agendamento de visitas

## Identificação

- PBI: #3830 — PBI 20 — RF12
- Task: #3842
- Responsável: Raiff Telecio
- Sprint: 3
- Data da execução: 18/11/2026
- Branch: tests/rf12-agendamentos-3842

## Objetivo

Validar o agendamento individual de visitas para participantes
incluídos, considerando persistência, conflitos, dados obrigatórios,
isolamento entre estudos e controle de acesso por perfil.

## Ambiente

- Java 21
- Spring Boot
- PostgreSQL via Docker
- React e TypeScript
- API REST com autenticação JWT
- Dados exclusivamente fictícios

## Testes automatizados

| Verificação | Resultado |
|---|---|
| ScheduledVisitTest | Aprovado |
| ScheduledVisitServiceTest | Aprovado |
| ScheduledVisitApiTest | Aprovado |
| ScheduledVisitRepositoryIntegrationTest | Aprovado |
| Maven clean verify | Aprovado |
| Vitest — Agendamentos | Aprovado |
| npm test | Aprovado |
| ESLint | Aprovado |
| Build web | Aprovado |

## Cenários funcionais

| ID | Cenário | Resultado |
|---|---|---|
| CT01 | Agendamento bem-sucedido | Aprovado |
| CT02 | Persistência após atualização | Aprovado |
| CT03 | Bloqueio de agendamento duplicado | PAprovado |
| CT04 | Bloqueio de data passada | Aprovado |
| CT05 | Validação de campos obrigatórios | Aprovado |
| CT06 | Somente participantes incluídos | Aprovado |
| CT07 | Agendamentos distintos permitidos | Aprovado |
| CT08 | Isolamento entre estudos | Aprovado |
| CT09 | Consulta pelo pesquisador | PAprovado |
| CT10 | Bloqueio de acesso não autorizado | Aprovado |
| CT11 | Validações HTTP na API real | Aprovado |

## Evidências

- [Testes backend](capturas/01-backend-testes-rf12.png)
- [Integração PostgreSQL](capturas/02-backend-integracao-postgresql.png)
- [Testes web](capturas/03-web-testes-rf12.png)
- [Testes gerais web](capturas/04-web-testes-gerais.png)
- [Lint e build](capturas/05-web-lint-build.png)
- [Agendamento realizado](capturas/06-agendamento-sucesso.png)
- [Persistência](capturas/07-agendamento-persistencia.png)
- [Duplicidade](capturas/08-agendamento-duplicado.png)
- [Data inválida](capturas/09-agendamento-data-invalida.png)
- [Campos obrigatórios](capturas/10-agendamento-campos-obrigatorios.png)
- [Participantes incluídos](capturas/11-agendamento-participantes-incluidos.png)
- [Agendamentos distintos](capturas/12-agendamentos-distintos.png)
- [Isolamento entre estudos](capturas/13-agendamento-isolamento-estudos.png)
- [Permissões do pesquisador](capturas/14-permissao-pesquisador.png)
- [Acesso negado](capturas/15-pesquisador-acesso-negado.png)
- [Administrador sem permissão](capturas/16-admin-acesso-negado.png)
- [Validação da API](capturas/17-api-conflitos-permissoes.png)

## Defeitos e observações

Registrar inconsistências encontradas, cenários de reprodução,
resultado esperado, resultado observado e links das Issues,
quando aplicável.

## Conclusão

Preencher após a execução dos testes e avaliação dos critérios
de aceite da PBI 20.
