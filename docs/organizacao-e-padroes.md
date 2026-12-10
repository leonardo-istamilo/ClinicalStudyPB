# ClinicalStudyPB — Organização e padrões de desenvolvimento

## Arquitetura adotada

O monorepo reúne três aplicações com ciclos de build próprios. O backend é uma aplicação Spring Boot organizada por domínio, com controllers/DTOs HTTP, serviços transacionais e repositórios. Web (React/TypeScript) e mobile (React Native/Expo) compartilham os contratos REST JSON e mantêm as regras autoritativas no backend. Essa é a Stack A da proposta acadêmica, escolhida para trabalhar orientação a objetos no servidor e compartilhar TypeScript nas interfaces. [Diagramas](../releases/release2/diagramas/README.md)

| Diretório | Conteúdo |
|---|---|
| `backend/` | Java 21, Maven, Spring Security, JPA/JDBC, Flyway e PostgreSQL. Pacote raiz `br.edu.uepb.clinicalstudypb` em `src/main/java`. |
| `web/` | SPA com Vite, React Router, Tailwind e módulos em `src/features`. |
| `mobile/` | Expo Router em `src/app`, domínio em `src/features` e cliente HTTP em `src/services`. |
| `docs/` | Padrões, protótipos e campanhas históricas de QA. |
| `releases/` | Escopo, processo, evidências e referências por release. |
| `.github/` | Workflow e modelo de Pull Request. |
| `scripts/` | Verificação de pré-requisitos, caminhos de QA e geração de relatório. |

**Persistência.** O Flyway, inicialmente apresentado como opção na proposta interna da Sprint 1, está consolidado em V1–V22. Hibernate valida o esquema. Alterações de persistência acompanham nova migration e testes. Compose dev e QA separam bancos e portas. [Guia backend](../backend/README.md)

**Autorização.** Spring Security valida JWT e usuário ativo. A API decide por perfil e, nas rotas correspondentes, por escopo do estudo ou titularidade da inclusão. O filtro de rotas/ações nos clientes orienta a navegação. Na web a sessão vive em memória. No app nativo, SecureStore mantém a sessão restaurável; Expo Web usa `sessionStorage`. [Guia web](../web/README.md) · [Guia mobile](../mobile/README.md)

## Testes e integração contínua

O código mantém testes junto a cada aplicação. O backend usa JUnit, Mockito, testes HTTP e integração PostgreSQL. Web usa Vitest e Node, com Playwright para API/DB reais. Mobile usa Jest e Testing Library, com roteiros E2E Android a partir do executor Playwright e ADB.

O workflow dispara em pushes e PRs. Seus cinco jobs cobrem backend, integração PostgreSQL, web, E2E web e mobile. Node vem de `web/.nvmrc`, Java é 21 e o banco de CI usa PostgreSQL 16. Android físico requer o ambiente local descrito no QA. JaCoCo exige 80% do bundle e, com `postgres-it`, de cada classe de serviço. Preserve logs, XMLs, capturas originais e falhas históricas quando registrar retestes. Vincule os resultados ao SHA e ao ambiente. [Workflow](../.github/workflows/ci.yml) · [Histórico de QA](qa/README.md)

## Colaboração e entrega

O Azure DevOps registra PBIs, Tasks, responsáveis e trabalho restante. O GitHub mantém branches, PRs, revisão e CI. Vincule o cartão do Azure no PR e informe escopo, comandos e resultados. Testes, documentação e revisão são responsabilidades compartilhadas. Use o [padrão de commits](padronizacao_commit.md) e o [modelo de PR](../.github/PULL_REQUEST_TEMPLATE.md).

A identificação por tags e o histórico por sprint ficam nos READMEs das releases. Use o [README principal](../README.md) para instalação. O detalhamento da [Release 2](../releases/release2/README.md) orienta o handoff para a [Release 3](../releases/release3/README.md).
