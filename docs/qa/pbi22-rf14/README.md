# QA — PBI 22 / RF14 — Registrar resultados fictícios

Execução: **23/11/2026**, America/Sao_Paulo. Base: `0e32e10`.

**Resultado: aprovado nos cenários executados.** Backend: 42 testes aprovados, sem falhas, erros ou testes ignorados. Web: 16 testes aprovados. Dados exclusivamente fictícios.

## Ambiente e alcance

Java 21, Spring Boot 3.3.5, PostgreSQL 16 em `docker-compose.qa.yml` (porta 55432), React e Vitest/jsdom. O banco QA é separado do banco de desenvolvimento; migrations Flyway reais e seeding desativado nos novos testes HTTP.

Os testes `ApiTest` usam MockMvc, JWT e segurança reais com serviços simulados. `HttpPersistenceTest` usa MockMvc com serviços, repositórios e PostgreSQL reais: o POST termina sua transação, uma conexão JDBC consulta o registro e um GET independente o recupera. A massa desses testes é removida por IDs ao final. `RepositoryIntegrationTest` valida constraints reais, com rollback por teste.

Os novos testes web exercitam páginas, formulário, provider e cliente HTTP reais; `fetch` e os contextos de estudos/visitas/agendamentos são simulados. Remontar a página confirma nova consulta HTTP no teste web; a prova de persistência no PostgreSQL está no teste backend. Não houve execução manual em navegador nem teste E2E navegador → API.

## Cenários e resultados

| ID | Cenário e expectativa | Evidência automatizada | Resultado |
|---|---|---|---|
| RF14-01 | Pesquisador registra: HTTP 201, IDs, atividade, valor, observação e data | `VisitEvaluationResultApiTest`; `HttpPersistenceTest` | Aprovado |
| RF14-02 | Coordenador/admin/participante não registram: 403; anônimo: 401 | `VisitEvaluationResultApiTest` | Aprovado |
| RF14-03 | Pesquisador/coordenador consultam: 200; demais perfis: 403; anônimo: 401 | `VisitEvaluationResultApiTest` | Aprovado |
| RF14-04 | Campos obrigatórios, espaços, limite de 1000 caracteres e UUID inválido: 400 | API e `ResultValidation.test.ts` | Aprovado |
| RF14-05 | AGENDADA/AUSENTE/CANCELADA: 422, sem inserção no banco | `VisitEvaluationResultHttpPersistenceTest` (3 casos) | Aprovado |
| RF14-06 | Duplicado: 409 e somente uma linha persistida | API, serviço, HTTP com banco e constraint UNIQUE | Aprovado |
| RF14-07 | Agendamento/atividade de outro estudo ou visita: 404; sem gravação | Serviço, HTTP com banco e FK composta | Aprovado |
| RF14-08 | Persistência após POST, leitura independente e normalização de espaços | `VisitEvaluationResultHttpPersistenceTest` | Aprovado |
| RF14-09 | Banco recusa resultado em branco e vínculo inconsistente | `VisitEvaluationResultRepositoryIntegrationTest` (4 casos) | Aprovado |
| RF14-10 | Formulário envia Bearer e payload corretos; sucesso; consulta após remontagem | `Results.real.test.tsx` | Aprovado |
| RF14-11 | Obrigatórios impedem POST; atividade já utilizada desabilitada | `Results.real.test.tsx` | Aprovado |
| RF14-12 | Erros 409/422/500 apresentados sem falso sucesso; botão liberado | `Results.real.test.tsx` | Aprovado |
| RF14-13 | 401 leva ao login/logout; 403 leva ao acesso negado sem logout | `Results.real.test.tsx` | Aprovado |
| RF14-14 | Coordenador visualiza resultados sem ação de registro | `Results.real.test.tsx` | Aprovado |

## Reprodução

Na raiz, PowerShell:

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
$env:RUN_RF14_DB_TESTS='true'
$env:DB_URL='jdbc:postgresql://localhost:55432/clinicalstudypb_qa'
$env:DB_USER='qa'
$env:DB_PASSWORD='qa'
mvn -o -B -f backend/pom.xml '-Dtest=VisitEvaluationResult*Test' test
Set-Location web
npm.cmd exec vitest run -- --configLoader runner src/features/studies/visits/results
npm.cmd exec tsc -- -b
npm.cmd exec eslint -- src/features/studies/visits/results/pages/Results.real.test.tsx
```

`-o` usa dependências previamente disponíveis no cache Maven; retirar se precisar baixá-las. As variáveis `DB_*` direcionam os testes de repositório existentes ao QA; o novo suporte HTTP usa `QA_DB_URL/QA_DB_USER/QA_DB_PASSWORD`, com os mesmos valores QA por padrão. Nunca apontar para banco com dados de desenvolvimento/produção.

O carregador `runner` evita falha do bundler da configuração Vite/Tailwind neste ambiente. A tentativa inicial dentro do sandbox falhou antes dos testes por acesso ao cache Maven/subprocessos; a execução registrada ocorreu com as permissões necessárias. Duas expectativas da nova massa foram ajustadas antes da execução final: código do candidato limitado a 30 caracteres e mensagem genérica prevista para HTTP 500.

## Evidências

- [Backend: 42 testes, incluindo PostgreSQL](logs/backend.log)
- [Web: 16 testes](logs/web.log)
- [TypeScript e ESLint do teste adicionado](logs/checks.log)

Não foram alteradas regras de produção. A autorização de acesso ao histórico por vínculo com estudo é objeto da validação específica do PBI 23/RF15.
