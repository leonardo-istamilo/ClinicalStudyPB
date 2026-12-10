# ClinicalStudyPB — Frontend Web

Interface web do **ClinicalStudyPB**, projeto acadêmico de **Engenharia de Software II da UEPB**, construída com React e TypeScript para gestão de estudos clínicos e recrutamento de candidatos fictícios.

> **Estado atual — 23/11/2026:** o fluxo web autenticado já integra visitas/atividades previstas (RF06), agendamento RF12, situação/auditoria RF13, resultados fictícios RF14, histórico RF15 e retirada RF16 ao backend real. O modo DEV pode manter dados locais. Após a migration V19, pesquisadores/coordenadores precisam ser responsáveis ou vinculados à equipe do estudo; a autorização é verificada também no backend. A descrição histórica da Sprint 2 abaixo foi preservada como contexto, mas **não deve ser usada para inferir o estado atual**. Use apenas dados fictícios. Veja [Release 2 — Sprint 3](../releases/release2/README.md).

## Estado consolidado — Release 2 / Sprint 4

A Release 2 integra RF12–RF16, decisões de reagendamento RF19, processamento de retirada RF20, painel RF21 e relatório RF22. O QA R21 exercitou painel com dados/vazio, autorização por vínculo, paginação de 103 estudos e comparação com RF22. O modo demonstrativo não comprova integração real. `npm test` executa Vitest e Node; `npm run build`, `npm run lint` e `npm run test:e2e` complementam a validação. R21: 531 testes e 14 E2E web aprovados.

Fonte: [QA R21 de 10/12/2026](../docs/qa/r2-final/README.md). As seções anteriores à rodada R21 mantêm valor histórico; o aceite final depende da CI do commit definitivo.

## 1. Escopo e entregas da Sprint 2

Esta seção guarda o histórico da Sprint 2. **O estado consolidado mais recente** está no [README da Release 2](../releases/release2/README.md) e nos testes E2E e de permissão descritos abaixo. Em 23/11, os requisitos web RF06 e RF12–RF16 estão integrados no modo autenticado.

O monorepo reúne `web/` (React), `backend/` (Spring Boot/PostgreSQL) e `mobile/` (React Native/Expo). A persistência da aplicação web ocorre pela API REST; o navegador não acessa o banco diretamente. O mobile mantém seu próprio fluxo demonstrativo, descrito no [README mobile](../mobile/README.md).

Em relação à Sprint 1, o frontend passou a consumir os endpoints de estudos, separou permissões de consulta e escrita e acrescentou o gerenciamento de critérios, visitas previstas e o fluxo de recrutamento até a inclusão.

| Requisito | Funcionalidades disponíveis no web | Situação dos dados |
| --- | --- | --- |
| **RF01 — Usuários** | Listagem paginada, consulta individual, cadastro, edição, busca e filtro por perfil | API real / PostgreSQL |
| **RF02 — Autenticação** | Login por e-mail/senha, JWT, confirmação via `/api/auth/me` e logout local | API real; sessão em memória |
| **RF03 — Controle de acesso** | Rotas protegidas, menus e ações por perfil; tratamento de 401/403 nos fluxos que usam o handler de autenticação | Frontend e autorização no backend |
| **RF04 — Estudos** | Listagem paginada, consulta, cadastro e edição com responsável, datas e limite de participantes | **Integrado à API nesta evolução**; dados locais em sessão DEV demonstrativa |
| **RF05 — Critérios** | Listagem por estudo, agrupamento em inclusão/exclusão, cadastro, edição e ordenação | API real; dados locais em sessão DEV demonstrativa |
| **RF06 — Visitas e atividades previstas** | Listagem, cadastro e edição de visitas do protocolo e de suas atividades | **API real em sessão autenticada**; modo DEV continua local. Integração incorporada após o registro inicial da Sprint 2 |
| **RF07 — Estado do estudo** | Ação com confirmação, indicação das transições permitidas e atualização após resposta do servidor | API real; simulação em sessão DEV demonstrativa |
| **RF08 — Candidatos** | Cadastro, listagem agregada por estudo, filtros e consulta individual | API real; edição disponível somente na demonstração local |
| **RF09 — Elegibilidade** | Formulário por critério, envio de avaliação, resultado, histórico e consulta de detalhes | API real; avaliação local separada no modo DEV |
| **RF10 — Consentimento simulado** | Consulta e registro de aceite acadêmico com confirmação explícita | Persistido na API; simulação local separada no modo DEV |
| **RF11 — Inclusão** | Consulta de inclusões por estudo, verificações prévias e confirmação da inclusão do candidato | Persistido na API; prévia local separada no modo DEV |

O consentimento é **acadêmico e simulado**, mesmo quando salvo no PostgreSQL: não constitui assinatura ou consentimento legal. As visitas do RF06 representam o planejamento do protocolo, não agendamentos individuais ou visitas realizadas.

### Fluxo de uso da Sprint 2

1. Como `ADMIN` ou `PESQUISADOR`, cadastre o estudo com título, objetivo, responsável, datas e limite de participantes. O responsável deve ser pesquisador ativo.
2. Como `PESQUISADOR`, cadastre critérios de inclusão e exclusão. Visitas e atividades também podem ser demonstradas, mas permanecem locais no web.
3. Como `PESQUISADOR` ou `COORDENADOR`, avance o estudo para recrutamento.
4. Como `COORDENADOR`, cadastre um candidato fictício e responda aos critérios de elegibilidade.
5. Consulte o resultado calculado pelo backend e o histórico de avaliações. Para inclusão, a avaliação mais recente deve ser `ELEGIVEL`.
6. Como `COORDENADOR`, registre o aceite simulado. O backend exige candidato `CADASTRADO` em estudo `RECRUTAMENTO` e permite apenas um consentimento por candidato.
7. Consulte as verificações de inclusão e confirme a operação. A API valida novamente elegibilidade, consentimento aceito, vínculo com o estudo, duplicidade e disponibilidade de vagas.

A inclusão efetiva ocupa uma vaga e cria um registro persistente. O frontend mantém o sucesso confirmado pelo POST mesmo que uma consulta posterior falhe; falhas de consulta não são interpretadas como ausência de consentimento ou inclusão.

## 2. Tecnologias

| Tecnologia | Utilização |
| --- | --- |
| **React 19** e **React DOM 19** | Interface por componentes |
| **TypeScript 5.9** | Tipagem e validação na compilação |
| **Vite 8** | Desenvolvimento, build e prévia local |
| **Tailwind CSS 4** | Estilos e responsividade |
| **React Router 7** | Navegação e proteção de rotas |
| **Context API** e hooks | Autenticação, estado por funcionalidade e consultas |
| **Fetch API** | Comunicação HTTP/JSON com JWT Bearer |
| **Vitest 5**, **Testing Library** e **jsdom** | Testes de componentes, hooks, regras e contratos |
| **Node.js `node:test`** | Suíte adicional em `tests/*.test.mjs` |
| **ESLint 10** | Análise estática |

Consulte [`package.json`](package.json) para as faixas de versões e [`package-lock.json`](package-lock.json) para as versões fixadas na instalação.

## 3. Perfis e permissões

As permissões da interface estão centralizadas em [`src/features/auth/access.ts`](src/features/auth/access.ts). As rotas usam `ProtectedRoute`; menus e ações reutilizam a mesma matriz.

| Operação | ADMIN | PESQUISADOR | COORDENADOR | PARTICIPANTE |
| --- | :---: | :---: | :---: | :---: |
| Gerenciar usuários | Sim | — | — | — |
| Consultar estudos | Sim | Sim | Sim | — |
| Criar/editar dados de estudos | Sim | Sim | — | — |
| Alterar estado do estudo | — | Sim | Sim | — |
| Consultar critérios e visitas previstas | — | Sim | Sim | — |
| Criar/editar critérios e visitas previstas | — | Sim | — | — |
| Consultar candidatos, avaliações, consentimentos e inclusões | — | Sim | Sim | — |
| Cadastrar candidatos, avaliar, registrar aceite e incluir | — | — | Sim | — |

A permissão de escrita de estudos foi separada da consulta: `COORDENADOR` já não acessa os formulários de criação/edição. `ADMIN` não recebe acesso automático às demais funcionalidades clínicas. O perfil `PARTICIPANTE` existe no domínio, mas não possui área funcional neste frontend.

Ocultar ações no React não substitui a autorização do Spring Security. O backend continua responsável por validar perfis e regras de negócio.

## 4. Organização do código

```text
web/
├── public/
├── src/
│   ├── app/Routes.tsx              # Rotas e composição dos providers
│   ├── features/
│   │   ├── auth/                  # Login, sessão, permissões, proteção e painéis DEV
│   │   ├── users/                 # Páginas, contexto, serviços e validações de usuários
│   │   ├── studies/
│   │   │   ├── components/        # Formulário, badges e diálogo de transição
│   │   │   ├── context/           # StudiesProvider: API real e modo demo
│   │   │   ├── pages/             # Listagem e cadastro/edição
│   │   │   ├── services/          # StudiesApi e StudyStatusApi
│   │   │   ├── criteria/          # Critérios: páginas, contexto, API e validação
│   │   │   ├── visits/            # Visitas/atividades: páginas e estado local
│   │   │   ├── validation/
│   │   │   └── studyTransitions.ts # Regras de transição da interface
│   │   └── candidates/
│   │       ├── components/        # Diálogos do fluxo de recrutamento
│   │       ├── context/           # Candidatos reais e estado demonstrativo separado
│   │       ├── hooks/             # Carregamento de opções de estudos
│   │       ├── pages/             # Listagem, cadastro e detalhes
│   │       ├── services/          # Contrato HTTP RF08
│   │       ├── validation/
│   │       ├── eligibility/       # Avaliação local/real, histórico e payloads RF09
│   │       ├── consent/           # Consulta e registro de consentimento RF10
│   │       └── inclusion/         # Verificações, consulta e inclusão RF11
│   ├── shared/
│   │   ├── api/                   # apiClient e interpretação de erros HTTP
│   │   └── components/            # Layout, marca e mensagens de feedback
│   ├── test/setup.ts              # Configuração de testes de interface
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tests/                         # Suíte node:test
├── .env.example
├── package.json
└── vite.config.ts                 # React, Tailwind e Vitest
```

A organização é por funcionalidade. Os testes Vitest ficam próximos aos arquivos testados (`*.test.ts` e `*.test.tsx`); a suíte nativa do Node permanece em `tests/`.

## 5. Configuração e execução local

### Pré-requisitos

- **Node.js 24 ou superior**, com npm. `web/.nvmrc` indica a versão de referência. A verificação desta atualização utilizou Node.js 24.13.0; a configuração local posterior iniciou a web com Node.js 26.13.0.

Como primeiro passo, execute a [verificação de pré-requisitos do projeto](../README.md#51-verificar-os-pré-requisitos) na raiz do repositório.
- **JDK 21** e **Maven** para o backend.
- **Docker Desktop / Docker Compose** para o PostgreSQL local.
- Monorepo com `web/`, `backend/` e `docker-compose.yml`.

Se a API estiver disponível em outro ambiente, configure sua URL e a origem permitida no CORS. Não é necessário executar o banco e o backend localmente nesse caso.

### Banco e backend

Na raiz do repositório:

```powershell
docker compose up -d db
docker compose ps
```

O PostgreSQL é exposto em `localhost:5433` (porta interna `5432`). Em outro terminal, partindo da raiz:

```powershell
cd backend
mvn spring-boot:run
```

Confira Java 21 com `mvn -version` e aguarde a inicialização do Spring Boot e a validação das migrations Flyway (atualmente V1–V13).

- API: `http://localhost:8080`
- Swagger: `http://localhost:8080/swagger-ui.html`
- Configuração e contratos completos: [README do backend](../backend/README.md).

### Frontend

Em outro terminal, partindo da raiz:

```powershell
cd web
npm ci
Copy-Item .env.example .env.local
npm run dev
```

No Git Bash, use `cp .env.example .env.local` para copiar o modelo. Se o PowerShell bloquear `npm.ps1` por política de execução, execute os mesmos comandos com **`npm.cmd`** (por exemplo, `npm.cmd ci` e `npm.cmd run dev`).

Abra a URL informada pelo Vite, normalmente `http://localhost:5173/login`.

| Variável | Configuração |
| --- | --- |
| `VITE_API_BASE_URL` | Base da API, sem `/api` ao final; padrão `http://localhost:8080` |
| `VITE_RF07_STATUS_API_ENABLED` | Consta no modelo com valor `true`, mas **não é consultada pelo código atual**; a integração de status depende da sessão real/demo |

O `.env.local` é ignorado pelo Git. Variáveis `VITE_` são públicas no navegador: não inclua senhas, segredos ou tokens. Reinicie o Vite após alterá-las. Se o Vite escolher outra porta, ajuste `CORS_ORIGINS` no backend para a origem utilizada.

### Contas demonstrativas da API

Com `SEED_ENABLED=true`, o backend cria contas fictícias se ainda não existirem:

| Perfil | E-mail |
| --- | --- |
| `ADMIN` | `admin@clinicalstudypb.local` |
| `PESQUISADOR` | `pesquisador@clinicalstudypb.local` |
| `COORDENADOR` | `coordenador@clinicalstudypb.local` |
| `PARTICIPANTE` | `participante@clinicalstudypb.local` |

A senha inicial é definida por `SEED_PASSWORD` no backend (padrão local: `Senha@123`). Alterar essa variável não redefine automaticamente contas já existentes. As credenciais padrão destinam-se apenas ao desenvolvimento local.

## 6. Rotas do frontend

Todas as rotas funcionais exigem sessão; o modo demonstrativo é permitido apenas em desenvolvimento.

| Rota | Finalidade | Perfis |
| --- | --- | --- |
| `/login` | Login | Pública |
| `/403` | Acesso negado | Pública |
| `/users` | Listagem de usuários | ADMIN |
| `/users/new` | Cadastro de usuário | ADMIN |
| `/users/:userId/edit` | Edição de usuário | ADMIN |
| `/studies` | Listagem de estudos | ADMIN, PESQUISADOR, COORDENADOR |
| `/studies/new` | Cadastro de estudo | ADMIN, PESQUISADOR |
| `/studies/:studyId/edit` | Edição de estudo | ADMIN, PESQUISADOR |
| `/studies/:studyId/criteria` | Critérios do estudo | PESQUISADOR, COORDENADOR |
| `/studies/:studyId/criteria/new` | Cadastro de critério | PESQUISADOR |
| `/studies/:studyId/criteria/:criterionId/edit` | Edição de critério | PESQUISADOR |
| `/studies/:studyId/visits` | Visitas previstas (locais) | PESQUISADOR, COORDENADOR |
| `/studies/:studyId/visits/new` | Cadastro de visita local | PESQUISADOR |
| `/studies/:studyId/visits/:visitId/edit` | Edição de visita local | PESQUISADOR |
| `/studies/:studyId/visits/:visitId/activities/new` | Cadastro de atividade local | PESQUISADOR |
| `/studies/:studyId/visits/:visitId/activities/:activityId/edit` | Edição de atividade local | PESQUISADOR |
| `/candidates` | Listagem de candidatos | PESQUISADOR, COORDENADOR |
| `/candidates/new` | Cadastro de candidato | COORDENADOR |
| `/candidates/:candidateId/edit` | Edição **somente em modo demo**; indisponível com API real | COORDENADOR |
| `/studies/:studyId/candidates/:candidateId` | Consulta individual, consentimento e inclusão | PESQUISADOR, COORDENADOR |
| `/candidates/:candidateId/eligibility` | Avaliação e histórico | PESQUISADOR, COORDENADOR; registro exclusivo de COORDENADOR |

A mudança de estado é uma ação na listagem de estudos. Consentimento e inclusão aparecem em painéis/diálogos e nos detalhes do candidato, sem rotas próprias. Caminhos não reconhecidos redirecionam para `/login`.

## 7. Integração com a API e regras do fluxo

[`apiClient.ts`](src/shared/api/apiClient.ts) centraliza `fetch`, JSON, cancelamento via `AbortSignal` e o cabeçalho `Authorization: Bearer <token>`. [`apiErrors.ts`](src/shared/api/apiErrors.ts) interpreta falhas em respostas HTTP.

### Endpoints consumidos

Os caminhos abaixo são relativos a `VITE_API_BASE_URL`. IDs reais são UUIDs. Para abreviar, `C = /api/studies/{studyId}/candidates/{candidateId}`.

| Método | Endpoint | Uso no web |
| --- | --- | --- |
| POST | `/api/auth/login` | Obter token |
| GET | `/api/auth/me` | Validar sessão e consultar usuário autenticado |
| GET / POST | `/api/users` | Listar usuários / cadastrar |
| GET / PUT | `/api/users/{id}` | Consultar / editar |
| GET / POST | `/api/studies` | Listar estudos paginados / cadastrar |
| GET / PUT | `/api/studies/{id}` | Consultar / editar |
| PATCH | `/api/studies/{id}/status` | Avançar estado com `{ status }` |
| GET / POST | `/api/studies/{studyId}/criteria` | Listar / cadastrar critérios |
| PUT | `/api/studies/{studyId}/criteria/{criterionId}` | Editar critério |
| GET / POST | `/api/studies/{studyId}/candidates` | Listar / cadastrar candidatos |
| GET | `C` | Consultar candidato individual |
| GET / POST | `C/evaluations` | Histórico / registrar nova avaliação |
| GET | `C/evaluations/{evaluationId}` | Detalhes da avaliação |
| GET / POST | `C/consent` | Consultar / registrar aceite simulado |
| POST | `C/inclusion` | Efetivar inclusão |
| GET | `/api/studies/{studyId}/included-participants` | Consultar participantes incluídos |

Não há chamadas web aos endpoints de visitas/atividades nesta versão. O backend também oferece desativação lógica de usuário via DELETE, mas a interface não possui botão específico para essa operação.

### Sessão e demonstração local

O login executa `POST /api/auth/login` e confirma o token com `GET /api/auth/me`. O JWT permanece **somente em memória**; recarregar a página exige novo login. Sair descarta a sessão local. Não há refresh automático nem endpoint de revogação de JWT nesta versão.

Os painéis DEV permitem simular perfis e erros HTTP. A sessão demo não possui JWT e mantém os dados demonstrativos em memória, sem autenticar na API. As prévias locais de elegibilidade, consentimento e inclusão não efetivam inclusões no banco. Os painéis não aparecem no build de produção.

### Estudos, critérios e paginação

- Estudos usam páginas de 10 registros. Busca, filtro de estado e contagens da tela consideram os registros carregados, não todo o banco.
- `ADMIN` escolhe o responsável entre pesquisadores ativos obtidos da primeira página de até 200 usuários. Para `PESQUISADOR`, a opção de responsável é o próprio usuário autenticado.
- As transições seguem `PLANEJAMENTO → RECRUTAMENTO → EXECUCAO → ENCERRADO`. Saltos, retornos e repetição são rejeitados pelo backend. A interface aplica o estado confirmado na resposta do PATCH.
- Critérios pertencem ao estudo e possuem tipo `INCLUSAO` ou `EXCLUSAO`, descrição e ordem. O modo autenticado consulta e grava na API; a sessão demo mantém estado separado.

### Candidatos e elegibilidade

- Não existe endpoint global `/api/candidates`: a listagem web agrega candidatos consultados por estudo, com até quatro requisições simultâneas e aviso de falhas parciais.
- As opções de estudos carregam até 20 páginas de 50 registros (até 1.000 estudos), com indicação de truncamento quando necessário.
- O cadastro exige nome fictício de até 150 caracteres e identificador de 3–30 caracteres (letras, números, ponto, hífen ou sublinhado). O identificador é normalizado para maiúsculas e deve ser único no estudo.
- O formulário adapta seus campos ao contrato da API. Não há PUT de candidatos; a edição real é bloqueada e permanece somente na demonstração.
- A avaliação real envia uma resposta por critério: `ATENDE`, `NAO_ATENDE` ou `PENDENTE`. O servidor calcula `ELEGIVEL`, `INELEGIVEL` ou `PENDENTE`; novas avaliações são acrescentadas ao histórico.
- Para inclusão, vale a avaliação mais recente. No modo demo, a avaliação e a prévia usam regras locais e não substituem esse resultado persistido.

### Consentimento e inclusão

O formulário web de consentimento envia **POST sem corpo**, registrando `ACEITO` pelo padrão da API. O contrato atual do backend também aceita `RECUSADO` e `note`, mas a tela ainda não oferece esses campos. Parte dos textos da interface ainda descreve o contrato anterior; consulte o [README do backend](../backend/README.md) para o contrato atualizado.

A inclusão consulta avaliações, consentimento e registros de incluídos antes de habilitar a confirmação. Somente `COORDENADOR` pode enviar o POST. O backend verifica novamente as condições e protege a operação contra duplicidade e concorrência no preenchimento de vagas.

### Erros e feedback

| Situação | Tratamento |
| --- | --- |
| 401 no login | Mensagem de credenciais inválidas |
| 401 em fluxo que utiliza `useApiErrorHandler` | Limpa sessão e redireciona ao login |
| 403 em fluxo que utiliza `useApiErrorHandler` | Redireciona para acesso negado |
| 400, 409 e 422 | Feedback de validação, conflito ou regra de negócio |
| 404 ao consultar consentimento de candidato já conhecido | Tratado como ausência de registro |
| Falha de consulta de inclusão/consentimento | Mostra erro e permite nova tentativa; não presume ausência |
| Falha de rede ou servidor | Mensagem de erro no fluxo correspondente |

O tratamento de sessão não é um interceptor global: alguns hooks e painéis de candidatos usam `getErrorMessage` e exibem o erro localmente. O painel DEV de erros produz respostas artificiais e não comprova uma chamada ao backend.

## 8. Comandos e testes

Execute em `web/`, após `npm ci`:

```powershell
npm run dev        # Desenvolvimento
npm run build      # TypeScript + build de produção Vite
npm run lint       # ESLint
npm run preview    # Prévia do build gerado
npm test           # Vitest seguido da suíte node:test
npm run test:watch # Vitest em modo de acompanhamento
```

Para executar as suítes separadamente:

```powershell
npx vitest run
node --test tests/*.test.mjs
```

O Vitest usa jsdom e a configuração de `src/test/setup.ts`. Os testes existentes abrangem autenticação, usuários, estudos e transições, critérios, cadastro/listagem/detalhes de candidatos, providers, contratos HTTP, avaliações e histórico, consentimento, inclusão, validações e cenários de erro. A suíte nativa cobre erros da API, permissões, contrato de usuários e validações de usuários/estudos.

Esses testes usam respostas simuladas e não substituem testes ponta a ponta com a API e o PostgreSQL. O projeto web não define script nem meta de cobertura no `package.json` atual. Registre resultados e evidências da versão efetivamente executada.

**Verificação desta atualização (09/11/2026):** `npm test` aprovado, com 37 arquivos e 208 testes Vitest, mais 59 testes Node (267 testes no total); `npm run build` e `npm run lint` aprovados. Não foi executada validação manual com backend/PostgreSQL nesta revisão documental.

### E2E web de acompanhamento — Sprint 3 / task 3870

O Playwright executa Chromium contra a build de produção, API Java e PostgreSQL reais. O fluxo cria um agendamento pela interface, registra realização/ausência/cancelamento, verifica persistência e auditoria no banco, recarrega a página e consulta a situação e o histórico como pesquisador. Não há interceptação de HTTP nem sessão demonstrativa.

Pré-requisitos: Node 24, Java 21, Maven e Docker. Na raiz:

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
Set-Location web
npm ci
npx playwright install chromium
npm run test:e2e
```

Em Linux, a instalação do navegador pode exigir `npx playwright install --with-deps chromium`, como configurado no CI. O comando E2E compila o backend e a web, verifica os tipos dos testes e gerencia os dois servidores automaticamente (API em `127.0.0.1:18080`, web em `127.0.0.1:4173`). As portas devem estar livres.

A massa é fictícia, criada por teste e removida ao final. O destino é exclusivamente o banco local `clinicalstudypb_qa` na porta 55432; as configurações `E2E_DB_PORT`, `E2E_DB_USER` e `E2E_DB_PASSWORD` permitem ajustar somente o acesso ao QA. Recarregar a aplicação encerra a sessão atual; o teste faz novo login para verificar os dados persistidos.

Relatórios: `playwright-report/` (HTML) e `test-results/e2e-junit.xml`. Screenshots das situações são anexadas; falhas preservam screenshot, vídeo e trace. Para abrir o relatório: `npx playwright show-report`. O job `web-e2e` publica os artefatos no GitHub Actions.

Veja o [roteiro, resultados e evidências da task 3870](../docs/qa/pbi27-task3870-e2e/README.md). Essa suíte cobre o acompanhamento de visitas; a falha de autorização RF15-QA-01 inicialmente encontrada no PBI 23 foi **corrigida e revalidada na Task #3871**, com [evidências de regressão](../docs/qa/pbi27-task3871-regressao/README.md).

### Retirada e preservação do histórico — RF16 / task 3855

A suíte E2E também cobre retirada pela interface, confirmação desatualizada com HTTP 409, persistência após novo login, bloqueio de agendamentos e consulta da avaliação anterior pelo pesquisador. As fixtures são identificadas por task e removidas por IDs. Para executar somente RF16 após preparar banco, dependências e Chromium como acima:

```powershell
npm run test:e2e -- retirada.spec.ts
# Repetibilidade com novas massas fictícias:
npm run test:e2e -- retirada.spec.ts --repeat-each=2
```

Os testes HTTP com PostgreSQL do backend são habilitados por `RUN_RF16_DB_TESTS=true`, inclusive no job de integração do CI. Veja o [relatório e evidências da task 3855](../docs/qa/pbi24-task3855-rf16/README.md).

### Permissões e equipe do estudo — task 3871

Profissionais visualizam apenas os estudos sob sua responsabilidade ou aos quais foram vinculados. O pesquisador responsável e o administrador podem abrir **Equipe** nas ações do estudo para vincular um pesquisador/coordenador ativo pelo e-mail ou remover o vínculo. O responsável tem acesso implícito e não é removido pela equipe. A revogação passa a valer na próxima consulta à API, sem depender do vencimento do JWT.

A migration V19 não concede acesso global aos coordenadores existentes: os vínculos precisam ser cadastrados antes que eles operem os estudos. O perfil continua determinando quais ações são permitidas dentro de cada estudo. Administradores podem gerenciar a equipe, mas não recebem acesso às telas clínicas de acompanhamento, resultados ou retirada.

O E2E de concessão/revogação e bloqueio por perfil roda com `npm run test:e2e -- permissoes.spec.ts`. Para a regressão completa de acompanhamento, retirada e permissões: `npm run test:e2e`. Veja os [resultados e a matriz de permissões](../docs/qa/pbi27-task3871-regressao/README.md).

### Verificação manual da Sprint 2

1. Inicie banco, backend e web; autentique com as contas fictícias de cada perfil.
2. Como `ADMIN`, valide listagem/cadastro/edição de usuários e cadastro de estudo com pesquisador ativo como responsável.
3. Como `PESQUISADOR`, crie/edite estudos e critérios. Confira a persistência após sair e entrar novamente.
4. Teste a transição sequencial do estudo e mensagens de rejeição de transições inválidas pela API.
5. Como `COORDENADOR`, cadastre um candidato, consulte detalhes e teste identificador duplicado/inválido. Confira que a edição real está indisponível.
6. Registre avaliações com resultados elegível, inelegível e pendente; consulte histórico e detalhes como coordenador e pesquisador.
7. Em estudo em recrutamento, registre aceite simulado e consulte o registro após novo login. Teste duplicidade e falha de consulta.
8. Com última avaliação elegível e aceite registrado, confirme inclusão. Consulte o vínculo persistido e teste bloqueios de duplicidade, falta de consentimento e limite de vagas.
9. Confira menus, ações e acesso direto a rotas com cada perfil; teste logout e falhas de autenticação/autorização.
10. **Procedimento histórico anterior à integração RF06:** as visitas/atividades eram locais. No código atual, verificar **persistência pela API em sessão real** e somente **memória no modo DEV**; confira o layout em telas menores.

## 9. Limitações e próximos passos

- **RF06 web:** **integração já concluída** após a Sprint 2; manter os testes de regressão e a distinção entre sessão autenticada e modo DEV.
- **Consentimento:** expor recusa e observação, se fizerem parte do escopo da interface, e atualizar os textos que ainda descrevem a API anterior.
- **Candidatos:** não há edição persistente sem evolução do backend; a agregação atual pode ficar incompleta por limite de estudos ou falhas parciais informadas na tela.
- **Sessão:** JWT em memória, sem renovação automática ou revogação remota. Uniformizar o tratamento de 401/403 nos painéis que hoje apenas exibem erros locais.
- **Buscas e seleções:** filtros de usuários/estudos limitados à página carregada e seleção administrativa de responsável limitada aos primeiros 200 usuários.
- **Confirmação de cadastro:** usuários e estudos ainda podem confundir uma gravação bem-sucedida com falha na consulta posterior da lista; o fluxo de candidatos já utiliza a resposta do POST como confirmação.
- **Escopo futuro:** a web já implementa agendamentos, situações, resultados fictícios, histórico e retirada (RF12–RF16). Essa era a situação histórica da Sprint 3; a rodada R21 registra integração mobile e validação de RF19–RF22.
- **Qualidade:** a Sprint 3 acrescentou testes E2E reais com Chromium/API/PostgreSQL e regressão de permissões. Continuar vinculando evidências ao commit de release; testes com mocks não comprovam integração mobile.

## 10. Colaboração e documentação relacionada

As entregas são organizadas por funcionalidade, versionadas em branches e integradas por Pull Requests vinculados às tarefas do Azure DevOps. O histórico da Sprint 2 registra integrações de estudos, critérios, estado, candidatos, elegibilidade, consentimento e inclusão, além da interface local de visitas e atividades.

Antes de abrir um PR, execute testes, lint e build e revise se a documentação distingue dados persistidos e demonstrativos. Evidências devem usar dados fictícios e omitir tokens e credenciais pessoais.

- [README principal](../README.md)
- [Backend: execução, regras, endpoints e migrations](../backend/README.md)
- [Mobile: funcionalidades e limites da demonstração](../mobile/README.md)
- [Organização e padrões de desenvolvimento](../docs/organizacao-e-padroes.md)
- [Documento da Release 1](../releases/release1/README.md)

Este README preserva parte da documentação histórica da Sprint 2, com correções do estado atual. Para o fechamento da Sprint 3, referências e indicadores, usar o [README da Release 2](../releases/release2/README.md).