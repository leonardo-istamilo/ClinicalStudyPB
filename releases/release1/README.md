# Release 1 — ClinicalStudyPB

- **Proposta:** Release 1 — Estrutura e recrutamento.
- **Sprints abrangidas:** Sprint 1 (13/10 a 26/10/2026) e Sprint 2 (27/10 a 09/11/2026), conforme a proposta da release.
- **Data indicada na proposta:** 09/11/2026.
- **Implementação RF06 verificada:** commit `a8a7d71fe6c8e98db1934a642d7ef4586599f9fe`, incorporado à `main` pelo merge `dd659cd` (PR #56).
- **Estado deste documento:** atualização da branch `docs/release1`; a ausência de tag formal impede identificar uma versão histórica de entrega.
- **Tag exigida:** `release1`
- **Tag encontrada localmente:** não há tag `release1` neste clone.
- **GitHub Release:** não foi possível confirmar a publicação por consulta ao GitHub neste ambiente.
- **Commit da release:** não definido enquanto a tag não for criada.
- **Data efetiva da entrega:** não confirmada pela ausência da tag.

> Este README separa (a) o planejamento da Sprint 1, (b) o estado registrado no relatório do Azure da Sprint 2, e (c) a implementação e os testes verificados em commits posteriores. A ausência da tag impede atribuir os resultados atuais ao conteúdo histórico efetivamente entregue.

## 1. Objetivo da entrega

A proposta da Release 1, intitulada **“Estrutura e recrutamento”**, abrange as Sprints 1 e 2: configurar repositório e arquitetura; estabelecer backend, web e mobile; implementar RF01–RF11; criar protótipos navegáveis; integrar as telas web ao backend; e testar/corrigir defeitos.

O resultado esperado é uma aplicação web funcional que permita cadastrar um estudo, avaliar candidatos e incluir participantes.

**Veredito: o objetivo principal está implementado no código verificado**, incluindo o fluxo web/API de RF06 para sessões autenticadas: cadastrar estudos, critérios e visitas previstas, registrar candidatos, avaliar elegibilidade, registrar consentimento simulado e incluir candidatos com persistência no backend. O modo demonstrativo de visitas continua usando dados locais. **A comprovação integral da entrega ainda depende de evidências:** mobile usa autenticação e dados simulados; o teste de concorrência real de RF11, capturas de interface, vínculo dos resultados à tag e revisão formal das sprints permanecem pendentes.

## 2. Requisitos da release

A tabela registra a situação encontrada no código do repositório para o escopo planejado até RF11. As capturas de tela e a associação dos resultados à versão final continuam pendentes.

| RF | Descrição | Situação | Justificativa / evidência |
|---|---|---|---|
| RF01 | Cadastrar e gerenciar usuários nos perfis de pesquisador, coordenador, administrador e participante | Implementado na web/API | API e interface web permitem ao Administrador cadastrar, consultar, atualizar e desativar usuários; há busca e filtro. A atribuição dos quatro perfis não significa que todos possuam fluxos mobile integrados. |
| RF02 | Autenticar e encerrar sessão | Parcial | Web/API usam login JWT; logout da web descarta a sessão local, sem endpoint de revogação do token. A tela mobile existe, mas o código verificado usa autenticação simulada, sem cliente de API/token seguro. |
| RF03 | Restringir funcionalidades conforme o perfil | Parcial | API aplica autorização por perfil e a web protege rotas, menus e ações; as telas do participante não têm área integrada à API. |
| RF04 | Cadastrar estudos com título, objetivo, responsável, datas e limite de participantes | Implementado na web/API | Cadastro, consulta/listagem paginada e atualização persistidos. `StudyRequest` recebe UUID `responsibleId` e validações; o serviço exige responsável pesquisador ativo. O item foi integrado/complementado na Sprint 2. |
| RF05 | Definir critérios de inclusão e exclusão para cada estudo | Concluído | A web permite consultar, cadastrar, editar e ordenar critérios; integração com a API. |
| RF06 | Definir visitas previstas e suas atividades no protocolo | Implementado na web/API autenticada | No commit `dd659cd`, `VisitsProvider` consome os endpoints REST para listar, criar e atualizar visitas e atividades; o backend persiste os dados. O modo demonstrativo continua usando estado local. A suíte web passou, mas não há teste E2E dedicado cobrindo o ciclo UI/API. O relatório do Azure registrava PBI 12 `Doing` (6/7 Tasks) e Task #3602 `Doing`; esses estados são um recorte histórico e não foram confirmados como estados finais. Não confundir RF06 com agendamento individual RF12. |
| RF07 | Gerenciar estados do estudo (planejamento, recrutamento, execução e encerrado) | Concluído | A web e a API permitem avançar sequencialmente entre os estados, com autorização e validação das transições. |
| RF08 | Cadastrar candidatos vinculados a um estudo | Concluído | Coordenador cadastra candidatos; a interface permite listar, filtrar e consultar dados persistidos pela API. |
| RF09 | Registrar avaliação dos critérios de elegibilidade | Concluído | A web permite avaliar critérios, consultar o resultado e acessar o histórico; registros integrados à API. |
| RF10 | Registrar consentimento simulado do candidato | Concluído | A web registra e consulta o aceite simulado na API. O consentimento é acadêmico, fictício e não equivale a consentimento legal. |
| RF11 | Incluir candidatos elegíveis com consentimento, respeitando o limite de vagas | Implementado; teste de concorrência real pendente | Backend transacional valida estudo/candidato, avaliação mais recente, consentimento, duplicidade e limite. `StudyRepository.findByIdForUpdate` usa bloqueio pessimista. Os testes verificados usam repositórios simulados; não foi encontrado teste concorrente contra PostgreSQL. O relatório do Azure registrava PBI 17 `Doing` (6/7 Tasks) e Task #3640 `Doing`; isso é compatível com a pendência de validação de concorrência, não prova falha da implementação. |

RF17 e RF18 foram adiantados como telas prototipadas com dados locais, fora da entrega funcional prevista para a Release 1; não estão integrados à API. RF12–RF16 e RF19–RF22 não fazem parte do escopo de implementação integral desta release. Diagramas ou telas de protótipo não são evidência de requisito integrado.

## 3. Funcionalidades entregues

O documento do projeto pede capturas reais das interfaces, incluindo exemplos de sucesso e erro/validação. Os únicos arquivos visuais versionados nesta pasta são os dois gráficos de burndown. As capturas de interface abaixo são marcadores de inclusão, não imagens existentes; não use dados pessoais ou clínicos reais.

| RF | Comportamento implementado | Captura de sucesso | Captura de erro/validação |
|---|---|---|---|
| RF01 — Usuários | Cadastro, consulta, edição, busca, filtro e desativação administrativa; suporte aos quatro perfis. | Adicionar `imagens/rf01-usuarios-sucesso.png` | Adicionar `imagens/rf01-usuarios-validacao.png` |
| RF02 — Autenticação | Login web com JWT e logout local; sem revogação do token no servidor. Mobile usa autenticação simulada. | Adicionar `imagens/rf02-login-sucesso.png` | Adicionar `imagens/rf02-login-credenciais-invalidas.png` |
| RF03 — Permissões | Restrições por perfil na API e nas rotas/ações web. | Adicionar `imagens/rf03-permissao-acesso.png` | Adicionar `imagens/rf03-permissao-negada.png` |
| RF04 — Estudos | Cadastro, consulta/listagem e atualização pela API e pela web, com validação dos dados. | Adicionar `imagens/rf04-estudos-sucesso.png` | Adicionar `imagens/rf04-estudos-validacao.png` |
| RF05 — Critérios | Cadastro, edição, ordenação e consulta de critérios por estudo, integrados à API. | Adicionar `imagens/rf05-criterios-sucesso.png` | Adicionar `imagens/rf05-criterios-validacao.png` |
| RF06 — Visitas previstas | Em sessão autenticada, listar, criar e atualizar visitas/atividades pela API persistente; no modo demonstrativo, os dados permanecem locais. | Adicionar `imagens/rf06-visitas-sucesso.png` (usar sessão autenticada e demonstrar persistência) | Adicionar `imagens/rf06-visitas-validacao.png` |
| RF07 — Estados do estudo | Transições sequenciais com confirmação e validação pela API. | Adicionar `imagens/rf07-transicao-sucesso.png` | Adicionar `imagens/rf07-transicao-invalida.png` |
| RF08 — Candidatos | Cadastro e consulta de candidatos por estudo, integrados à API. | Adicionar `imagens/rf08-candidatos-sucesso.png` | Adicionar `imagens/rf08-candidatos-validacao.png` |
| RF09 — Elegibilidade | Registro e consulta de avaliações e histórico por critério. | Adicionar `imagens/rf09-elegibilidade-sucesso.png` | Adicionar `imagens/rf09-elegibilidade-validacao.png` |
| RF10 — Consentimento simulado | Registro e consulta do aceite fictício pela API. | Adicionar `imagens/rf10-consentimento-sucesso.png` | Adicionar `imagens/rf10-consentimento-validacao.png` |
| RF11 — Inclusão | Inclusão persistida após validação de elegibilidade, aceite e vagas disponíveis. | Adicionar `imagens/rf11-inclusao-sucesso.png` | Adicionar `imagens/rf11-inclusao-regra-negocio.png` |

Os nomes acima são espaços reservados: salve as capturas reais em `releases/release1/imagens/` e substitua cada instrução “Adicionar” por um link ou incorporação Markdown, por exemplo `![RF01 — cadastro concluído](imagens/rf01-usuarios-sucesso.png)`. Para demonstrar o protótipo mobile, adicionar `imagens/mobile-login.png`, `imagens/mobile-estudos.png` e `imagens/mobile-visitas.png`, identificando explicitamente que autenticação e dados são simulados. **[PENDENTE DE EVIDÊNCIA — capturas web e mobile dos fluxos de sucesso e erro/validação.]**

## 4. Arquitetura e stack tecnológica

O estado implementado consultado está organizado em um monorepositório com backend, aplicação web e aplicação mobile:

- **Backend:** Java 21 e Spring Boot 3.3.5; API REST, Spring Security, autenticação JWT, Spring Data JPA, Flyway e PostgreSQL 16. A API é documentada com OpenAPI/Swagger UI.
- **Web:** React 19.3.1, TypeScript 5.9.3 e Vite 8.3.4; autenticação, usuários e estudos consomem a API.
- **Mobile:** React Native 0.88.0, Expo ~58.0.16 e React 19.3.0; protótipo demonstrativo com dados/autenticação simulados, ainda sem integração funcional com a API.

O backend utiliza Controllers, Services e Repositories, com DTOs para transferência e validação de dados. O Docker Compose disponibiliza PostgreSQL 16 na porta local 5433; o backend aplica as migrações Flyway. O fluxo web integrado usa HTTP/JSON e autenticação JWT Bearer. Para RF06, sessões autenticadas usam a API persistente; a sessão demonstrativa permanece baseada em dados locais.

Versões conferidas nos manifests do estado atual: Java 21, Spring Boot 3.3.5, PostgreSQL 16, Node especificado em `web/.nvmrc`, React 19.3.1/TypeScript 5.9.3/Vite 8.3.4 na web, e Expo ~58.0.16/React Native 0.88.0/React 19.3.0 no mobile. O POM declara JaCoCo 0.8.12 e gate de 80% das linhas. Não há Maven Wrapper versionado.

**Alterações em relação ao plano:** sem tag `release1` ou baseline histórica, não é possível determinar de forma confiável a diferença entre a arquitetura planejada e a arquitetura no commit de entrega. No código atual há API REST, persistência de estudos, critérios, recrutamento e visitas previstas, Swagger/OpenAPI e autenticação Bearer. **[PENDENTE DE EVIDÊNCIA — versão/tag da release e registro das alterações arquiteturais efetivamente feitas durante as sprints.]**

O workflow [.github/workflows/ci.yml](../../.github/workflows/ci.yml) define lint, testes e build web, além de `mvn verify` para o backend quando o POM existe; não possui job mobile. O arquivo ainda contém comentários antigos que dizem que o backend não tem `pom.xml`, embora ele exista e o job Maven esteja ativo. Não foi possível confirmar uma execução remota da CI para uma tag Release 1.

Para mais detalhes, consultar o [README principal](../../README.md) e o documento de [organização e padrões](../../docs/organizacao-e-padroes.md).

**Limitações verificadas em relação à proposta:** RF06 está integrado à API no fluxo autenticado, mas não possui teste E2E dedicado; o logout web é local, sem revogação do JWT no servidor; mobile usa mocks e não está integrado; o teste de concorrência real de RF11 não foi comprovado. A matriz planejada registrada no [README principal](../../README.md) permite cadastro/edição de estudos por ADMIN e PESQUISADOR, assim como o backend atual. **[PENDENTE DE CONFIRMAÇÃO — conferir essa matriz com o documento acadêmico original antes de afirmar divergência de permissão.]** As suítes automatizadas executadas estão descritas abaixo, mas não estão associadas a uma tag.

## 5. Testes e cobertura

Não há tag `release1` para vincular estes resultados à entrega histórica. As verificações do backend e mobile abaixo foram executadas em 10/11/2026 neste clone; a validação web da implementação RF06 foi executada no commit `dd659cd` (Windows). Portanto, descrevem estados de código consultados, não uma validação da versão formal da release.

| Indicador | Resultado |
|---|---|
| Versões examinadas | Backend/mobile: commit `32740289ea8f1afc4c79482ef28a1d873d3699b6`; integração web RF06: merge `dd659cd` (PR #56); nenhuma tag `release1` local |
| Ambiente e data | Windows, 10/11/2026; Java 21, Node da versão indicada em `web/.nvmrc` |
| Backend — testes | `mvn -f backend\pom.xml "-DforkCount=1" verify` — BUILD SUCCESS; 241 testes, 0 falhas, 0 erros, 0 ignorados |
| Backend — JaCoCo | 590/660 linhas cobertas (89,39%); 126/144 branches (87,50%). Gate configurado de 80% das linhas passou. Métrica agregada do bundle, com somente a classe de entrada excluída; não representa isoladamente RF01–RF11 nem uma seleção rigorosa de código de negócio. |
| Web — testes | No merge `dd659cd` (`main`): `npm test` — 211 testes Vitest aprovados; `node --test tests/*.test.mjs` — 59 aprovados; total 270, sem falhas |
| Web — qualidade | No merge `dd659cd`: `npm run lint` — aprovado; `npm run build` — aprovado (`tsc -b` + Vite 8.3.4) |
| Mobile — testes | `npm run test:ci` — 4 suítes, 21 testes aprovados na execução repetida; cobertura de linhas 90%. Uma execução anterior em paralelo com validações web teve 3 timeouts; a repetição isolada passou. Dados/autenticação testados são simulados. |
| Mobile — lint | `npm run lint` não passou: `expo lint` tentou configurar o ESLint automaticamente e terminou com erro de verificação da versão/configuração. Não há resultado de lint mobile aprovado. |
| Relatórios locais | `backend/target/site/jacoco/` e `backend/target/surefire-reports/`; gerados localmente e não versionados/publicados |
| Integração/E2E | Testes de API usam Spring MVC Test e serviços/repositórios simulados; não equivalem a E2E contra PostgreSQL. Não foi identificada uma suíte E2E automatizada web/mobile. |
| GitHub Actions | Workflow local definido em `.github/workflows/ci.yml`; execução remota associada a `release1` não confirmada neste ambiente |

### Como reproduzir os testes

#### Web

Requisitos: Node.js na versão indicada em `web/.nvmrc` e npm compatível com o projeto.

```bash
cd web
npm ci
npm run lint
npm test
npm run build
```

No merge `dd659cd`, testes, lint e build web foram aprovados conforme os resultados acima.

#### Backend

Executar a partir da raiz do repositório. Como o Maven Wrapper não está versionado neste clone, foi usado o Maven instalado:

```powershell
mvn -f backend\pom.xml "-DforkCount=1" verify
```

A execução neste clone passou com 241 testes e gerou JaCoCo. Os percentuais apresentados são do relatório agregado; não devem ser interpretados como cobertura exclusiva do código de RF01–RF11 ou como prova de cobertura de uma tag.

#### Mobile

Executar em `mobile/`:

```bash
npm ci
npm run test:ci
```

O `package.json` define `test:ci` como Jest em modo CI com cobertura. Resultado desta verificação: 4 suítes e 21 testes aprovados (90% de linhas), após uma tentativa anterior que teve três timeouts durante execução concorrente. O fluxo usa mocks e não demonstra integração mobile com a API. `npm run lint` foi tentado, mas o script Expo terminou com erro ao configurar/verificar a versão e configuração do ESLint.

## 6. Problemas conhecidos e pendências

Registrar nesta seção os problemas identificados durante a validação da release, incluindo o impacto e a situação de cada item.

| Pendência / divergência | Impacto e evidência atual |
|---|---|
| Testes E2E da integração RF06 | A implementação web autenticada consome a API no merge `dd659cd`, mas não foi identificada uma suíte dedicada que valide o ciclo da interface contra a API e o PostgreSQL; os testes web, lint e build passaram, e os testes backend disponíveis não substituem esse E2E. |
| Teste de concorrência real de RF11 | O serviço é transacional e solicita lock pessimista do estudo; o teste de serviço usa mocks. O teste de integração concorrente contra PostgreSQL indicado pela Task #3640 não foi verificado no código/testes disponíveis. |
| RF02 mobile | Código atual usa autenticação simulada; integração com API, armazenamento seguro do token e proteção de rotas ainda não foram comprovados. |
| RF17/RF18 mobile | Telas e estados são protótipos com dados locais. Não equivalem a acesso autenticado a estudos/visitas reais do participante. |
| Capturas de interface | Não há screenshots de interfaces na pasta; incluir exemplos reais de sucesso e erro/validação conforme a seção 3. |
| Identificação da versão | Não há tag `release1` local; commit e relatórios atuais não podem ser tratados como a versão histórica avaliada. |
| GitHub Release e CI remota | Não foi possível confirmar publicação ou execução remota neste ambiente. O workflow local existe; sua configuração ainda contém comentário obsoleto sobre inexistência de `backend/pom.xml`. |
| Revisões e impedimentos | O material fornecido não registra ata/review, impedimentos ou melhorias decididas. Não afirmar que não houve; obter confirmação dos integrantes. |
| Planejamento Sprint 1 e estado final das tarefas | O plano da Sprint 1 não registra os estados finais das tarefas nem IDs Azure. “João Gabriel” no planejamento e “João Caetano” no relatório da Sprint 2 são o mesmo integrante: João Gabriel Caetano de Aquino Silva. |
| Métrica de cobertura da disciplina | JaCoCo agregado do clone passou o gate de 80%, mas inclui os pacotes do backend e não é uma medição isolada do escopo de negócio da Release 1. Não atribuir o percentual à tag ausente. |
| Lint mobile e estabilidade do teste | `npm run lint` falhou ao configurar/verificar ESLint; uma primeira execução dos testes teve timeouts, enquanto a repetição passou. Investigar antes de declarar lint aprovado ou suite estável. |

O relatório Azure referido no material fornecido é um recorte, não uma confirmação do estado final em 09/11/2026. A classificação de requisito nesta documentação considera separadamente o código/testes verificados no commit atual.

## 7. Processo de desenvolvimento

### 7.1 Sprint 1 — planejamento, equipe, burndown e revisão

**Período:** 13/10/2026–26/10/2026. **Planejamento:** 9 PBIs, 73 Tasks e 119,5 horas estimadas. As horas são estimativas do plano, não horas efetivamente trabalhadas. Não foram fornecidos IDs Azure das Tasks nem estados finais; não inferir conclusão a partir do código atual.

**Objetivo:** estabelecer arquitetura e estrutura inicial, configurar backend, web e mobile, iniciar RF01–RF04 e criar protótipos navegáveis.

**Papéis e contribuições planejadas:**

| Integrante (grafia do plano) | Papel e contribuições planejadas |
|---|---|
| Leonardo | Gerente/líder técnico; arquitetura, padrões, API, integração, decisões, revisões e acompanhamento. |
| Alissom | Backend; regras de negócio, modelagem/persistência, serviços, endpoints REST e testes backend. |
| Raiff | Web — usuários/autenticação; telas, login, rotas protegidas, integração e testes de componentes. |
| João Gabriel Caetano de Aquino Silva | Web — estudos/layout; telas, layout, integração e testes de componentes. No material da Sprint 1 aparece abreviado como “João Gabriel”. |
| Joaquim | Mobile; estrutura React Native/Expo, navegação, protótipos, testes e documentação. |
| Antonio | QA/DevOps; testes, cobertura, CI, evidências e documentação. |

Testes, documentação e revisão de código são responsabilidades compartilhadas. A tabela abaixo registra **tarefas e estimativas planejadas**, não comprova conclusão.

<details>
<summary>Backlog detalhado da Sprint 1 — 9 PBIs e 73 Tasks planejadas</summary>

#### PBI 01 — Configuração do repositório e arquitetura (11h; 8 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Criar repositório GitHub | Leonardo | 1h |
| Definir estrutura de pastas | Leonardo | 1h |
| Definir estratégia de branches e Pull Requests | Leonardo | 1h |
| Definir arquitetura inicial | Leonardo | 2h |
| Configurar PostgreSQL e Docker Compose | Alissom | 2h |
| Configurar variáveis de ambiente | Leonardo | 1h |
| Criar diagrama de arquitetura | Leonardo | 2h |
| Criar estrutura inicial do README | Antonio | 1h |

#### PBI 02 — Estrutura inicial do backend, web e mobile (14h; 9 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Criar projeto Spring Boot | Alissom | 2h |
| Configurar JPA/PostgreSQL | Alissom | 2h |
| Configurar Swagger/OpenAPI | Alissom | 1h |
| Criar projeto React + TypeScript | Raiff | 1,5h |
| Criar rotas e layout base web | João Gabriel | 2h |
| Criar projeto React Native + Expo | Joaquim | 1,5h |
| Configurar navegação mobile | Joaquim | 2h |
| Configurar CORS e URL da API | Leonardo | 1h |
| Validar execução dos projetos | Antonio | 1h |

#### PBI 03 — RF01: gerenciamento de usuários (23h; 12 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Modelar User e Role | Alissom | 2h |
| Criar migration | Alissom | 1h |
| Criar UserRepository | Alissom | 1h |
| Criar UserService | Alissom | 2h |
| Criar DTOs e validações | Leonardo | 2h |
| Criar endpoints de usuários | Alissom | 3h |
| Criar listagem de usuários web | Raiff | 2h |
| Criar formulário de cadastro/edição | Raiff | 3h |
| Integrar frontend com API | Raiff | 2h |
| Criar validações e mensagens web | Raiff | 1,5h |
| Criar testes backend | Antonio | 2h |
| Criar testes web | Antonio | 1,5h |

#### PBI 04 — RF02: autenticação e encerramento de sessão (16h; 9 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Configurar Spring Security/JWT | Leonardo | 2h |
| Criar serviço de autenticação | Alissom | 3h |
| Criar endpoint de login | Alissom | 1,5h |
| Configurar hash de senha | Alissom | 1h |
| Criar tela de login web | Raiff | 2,5h |
| Criar contexto/estado de autenticação | Raiff | 2h |
| Implementar logout web | Raiff | 1h |
| Testar autenticação backend | Antonio | 1,5h |
| Testar login web | Antonio | 1,5h |

#### PBI 05 — RF03: controle de acesso por perfil (11h; 7 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Definir matriz de permissões | Leonardo | 1h |
| Implementar autorização por perfil | Alissom | 2,5h |
| Proteger endpoints | Leonardo | 1,5h |
| Criar ProtectedRoute no React | Raiff | 2h |
| Adaptar menus conforme perfil | Raiff | 1h |
| Tratar erros HTTP 401 e 403 | Raiff | 1h |
| Criar testes de autorização | Antonio | 2h |

#### PBI 06 — RF04: cadastro e gerenciamento de estudos (20h; 10 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Modelar entidade Study | Alissom | 2h |
| Criar migration e repository | Alissom | 1,5h |
| Criar DTOs e validações | Leonardo | 1,5h |
| Criar StudyService | Alissom | 2h |
| Criar endpoints REST | Alissom | 2,5h |
| Criar listagem de estudos | João Gabriel | 2h |
| Criar formulário de estudos | João Gabriel | 3h |
| Integrar web com backend | João Gabriel | 2h |
| Criar testes backend | Antonio | 2h |
| Criar testes web | Antonio | 1,5h |

#### PBI 07 — protótipos navegáveis (9h; 5 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Criar protótipo de login e usuários | Raiff | 2h |
| Criar protótipo de dashboard e estudos | João Gabriel | 2h |
| Criar protótipo mobile | Joaquim | 3h |
| Revisar fluxos de navegação | Leonardo | 1h |
| Registrar links dos protótipos no README | Joaquim | 1h |

#### PBI 08 — testes, qualidade e integração contínua (9,5h; 8 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Configurar testes backend | Antonio | 1h |
| Configurar JaCoCo | Antonio | 1h |
| Configurar testes web | Antonio | 1h |
| Configurar testes mobile | Joaquim | 1h |
| Configurar GitHub Actions | Antonio | 2h |
| Configurar lint | Antonio | 1h |
| Definir política de PR/revisão | Leonardo | 1h |
| Criar smoke test inicial | Antonio | 1,5h |

#### PBI 09 — documentação inicial (6h; 5 Tasks)

| Tarefa planejada | Responsável | Estimativa |
|---|---|---:|
| Documentar escopo, equipe e stack | Antonio | 1,5h |
| Criar `releases/release1/README.md` | Antonio | 1h |
| Documentar instalação inicial | Joaquim | 1,5h |
| Documentar arquitetura | Leonardo | 1h |
| Registrar planejamento da Sprint 1 | Antonio | 1h |

**Estimativa planejada por pessoa:** Leonardo 20h; Alissom 32h; Raiff 21,5h; João Gabriel 11h; Joaquim 10h; Antonio 25h; total 119,5h. Não são horas executadas.

</details>

**Estado técnico verificado posteriormente:** a referência atual contém API/web para usuários, autenticação e estudos, e app mobile demonstrativo. Isso não comprova quais Tasks da Sprint 1 foram concluídas dentro das datas daquela sprint. O login mobile passou a ser planejado explicitamente como trabalho parcial na Sprint 2.

**Burndown Sprint 1 — imagem recebida:**

![Burndown da Sprint 1 (13/10/2026 a 26/10/2026)](imagens/Burndown_sprint1.png)

**Leitura do gráfico:** a linha de trabalho restante permanece próxima de 120 até 22/10 e cai para perto de zero no encerramento, enquanto a linha ideal desce gradualmente. O painel mostra `0%` concluído, `0` restante e variação de escopo `-121`; esses indicadores não são coerentes entre si. **[PENDENTE DE EVIDÊNCIA — validar a configuração/dados do relatório no Azure DevOps e registrar a análise do planejado versus realizado com a equipe.]**

**Revisão da Sprint 1:** entregas observáveis hoje incluem base backend/web/mobile, usuários, autenticação e estudos. Não há ata ou registro fornecido de review, impedimentos, aceite ou ações de melhoria daquela sprint. **[PENDENTE DE EVIDÊNCIA — confirmar review, impedimentos e melhorias com a equipe; não presumir que não houve impedimentos.]**

### 7.2 Sprint 2 — registro do Azure, implementação verificada, burndown e revisão

**Período:** 27/10/2026–09/11/2026. **Objetivo:** integrar RF04 web/API; avançar RF05–RF11 e suas validações; continuar login mobile e preparar telas de participante.

**Recorte do relatório Azure fornecido:** 10 PBIs, 63 Tasks (56 `Done`, 7 `Doing`); 103h estimadas nos oito PBIs que têm estimativa; PBIs 18 e 19 não têm estimativa. Não há horas consumidas ou estimativas por Task no relatório. As Tasks #3535 e #3541 aparecem como `DESCONSIDERAR` e não entram na contagem. O material identifica o arquivo `Sprint2_TEAM6_PBIs_e_Tasks.pdf` (20 páginas), que não está versionado neste repositório. Os estados são do relatório exportado, não confirmação do estado final em 09/11.

**Pessoas conforme papéis informados para a sprint:** Alissom gerente/líder técnico; Leonardo backend; Raiff web recrutamento; João Gabriel Caetano de Aquino Silva web estudos; Joaquim mobile; Antonio QA. Nas Tasks do relatório, este integrante aparece abreviado como **João Caetano**; “João Gabriel” e “João Caetano” são a mesma pessoa. Testes, documentação e revisão são compartilhados.

**Distribuição de Tasks no recorte do PDF:** Leonardo 18 (15 `Done`, 3 `Doing`); Alissom 13 (13/0); Raiff 9 (9/0); Joaquim 9 (5/4); João Gabriel Caetano de Aquino Silva (registrado como “João Caetano”) 8 (8/0); Antonio 6 (6/0). Os números referem-se às Tasks descritas no relatório, não ao esforço consumido.

| ID Azure | PBI / requisito | Estado no relatório | Tasks Done/Total | Estimativa do PBI |
|---:|---|---|---:|---:|
| 3508 | PBI 10 — RF04 — Revisar e integrar estudos à API | Done | 5/5 | 8h |
| 3532 | PBI 11 — RF05 — Critérios de inclusão/exclusão | Done | 7/7 | 14,5h |
| 3595 | PBI 12 — RF06 — Visitas previstas e atividades | Doing | 6/7 | 13,5h |
| 3603 | PBI 13 — RF07 — Estados dos estudos | Done | 5/5 | 10h |
| 3609 | PBI 14 — RF08 — Cadastrar candidatos | Done | 7/7 | 14h |
| 3617 | PBI 15 — RF09 — Elegibilidade | Done | 7/7 | 16h |
| 3625 | PBI 16 — RF10 — Consentimento simulado | Done | 7/7 | 10h |
| 3633 | PBI 17 — RF11 — Incluir candidatos dentro do limite | Doing | 6/7 | 17h |
| 3693 | PBI 18 — RF02 — Login/logout mobile via API | Doing | 2/6 | Não informada |
| 3700 | PBI 19 — RF17/RF18 — Telas Meus Estudos/Minhas Visitas | Doing | 4/5 | Não informada |

As tabelas a seguir preservam tarefas, responsáveis e estados conforme o recorte exportado. `Done` não comprova, por si só, execução bem-sucedida ou integração no código presente.

<details>
<summary>Backlog detalhado da Sprint 2 — 10 PBIs e 63 Tasks registradas</summary>

#### PBI 10 — RF04 — Azure #3508 — Done; 5/5 Tasks; estimativa 8h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3562 | Revisar branch `feature/integrar-web-com-backend-3309` e ajustar PR para main | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3569 | Executar cadastro/listagem/edição de estudos com API real e corrigir ajustes | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3573 | Verificar contrato UUID, `responsibleId` e autorizações no backend | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3578 | Validar integração ponta a ponta e regressão de RF04 | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3582 | Revisar PR e integrar branch sem perder trabalho já implementado | Alissom Rodrigues | Done |

RF04 foi descrito como revisão/integração da branch existente, não necessariamente reimplementação integral. O histórico local contém a integração `3b4bc17`; o código verificado confirma `responsibleId` UUID e limite de participantes.

#### PBI 11 — RF05 — Azure #3532 — Done; 7/7 Tasks; estimativa 14,5h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3588 | Refinar tipos, ordem, vínculo e permissões dos critérios | Alissom Rodrigues | Done |
| 3589 | Criar entidade, migration e repository de critérios por estudo | Leonardo Ferreira | Done |
| 3590 | Implementar DTOs, validações, service e endpoints REST | Alissom Rodrigues | Done |
| 3591 | Criar tela de listagem e formulário dos critérios | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3592 | Integrar interface de critérios com API | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3593 | Criar testes unitários das regras de critérios | Leonardo Ferreira | Done |
| 3594 | Validar endpoints e componentes de critérios | Antonio Lins | Done |

#### PBI 12 — RF06 — Azure #3595 — Doing; 6/7 Tasks; estimativa 13,5h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3596 | Definir modelo de visita prevista e atividades (não confundir com RF12) | Alissom Rodrigues | Done |
| 3597 | Criar entidades, migrations e repositories | Alissom Rodrigues | Done |
| 3598 | Implementar validações, service e endpoints REST | Leonardo Ferreira | Done |
| 3599 | Criar telas para visitas previstas e atividades | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3600 | Integrar telas ao backend | João Gabriel Caetano de Aquino Silva (João Caetano no relatório) | Done |
| 3601 | Criar testes unitários de visitas previstas | Leonardo Ferreira | Done |
| 3602 | Verificar testes de API e componentes de visitas previstas | Leonardo Ferreira | Doing |

O recorte do Azure registra a Task #3600 `Done` e a #3602 `Doing`, mas não comprova os estados finais. Posteriormente, o commit `a8a7d71` integrou o fluxo autenticado da tela web à API e foi incorporado pelo merge `dd659cd` (PR #56). A suíte backend inclui testes API/serviço e a suíte web passou nesse merge; não foi identificado teste E2E dedicado para a integração UI/API.

#### PBI 13 — RF07 — Azure #3603 — Done; 5/5 Tasks; estimativa 10h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3604 | Definir matriz de transições e perfis autorizados | Alissom Rodrigues | Done |
| 3605 | Implementar mudança de estado usando o enum `StudyStatus` existente | Alissom Rodrigues | Done |
| 3606 | Adicionar ação de mudança de estado na web | Raiff Telecio | Done |
| 3607 | Testar transições válidas e inválidas no service | Leonardo Ferreira | Done |
| 3608 | Verificar testes de API e bloqueio por perfil | Antonio Lins | Done |

#### PBI 14 — RF08 — Azure #3609 — Done; 7/7 Tasks; estimativa 14h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3610 | Definir modelo Candidate, permissões e vínculo com Study | Alissom Rodrigues | Done |
| 3611 | Criar entidade e migration de candidatos | Leonardo Ferreira | Done |
| 3612 | Implementar DTOs, validações, service e endpoints de candidatos | Alissom Rodrigues | Done |
| 3613 | Criar listagem e formulário web de candidatos | Raiff Telecio | Done |
| 3614 | Integrar módulo de candidatos à API | Raiff Telecio | Done |
| 3615 | Criar testes unitários do cadastro | Leonardo Ferreira | Done |
| 3616 | Validar API, componentes e regras de acesso | Antonio Lins | Done |

#### PBI 15 — RF09 — Azure #3617 — Done; 7/7 Tasks; estimativa 16h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3618 | Definir semântica de avaliação: critérios satisfeitos, não satisfeitos e pendentes | Alissom Rodrigues | Done |
| 3619 | Criar entidades e migration de respostas/avaliação | Leonardo Ferreira | Done |
| 3620 | Implementar avaliação de elegibilidade e endpoints | Leonardo Ferreira | Done |
| 3621 | Criar formulário de avaliação por critério no web | Raiff Telecio | Done |
| 3622 | Integrar formulário e exibir resultado ao coordenador | Raiff Telecio | Done |
| 3623 | Testar elegível, inelegível, pendente e critérios inconsistentes | Leonardo Ferreira | Done |
| 3624 | Validar integração e componentes de elegibilidade | Antonio Lins | Done |

#### PBI 16 — RF10 — Azure #3625 — Done; 7/7 Tasks; estimativa 10h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3626 | Definir registro mínimo do consentimento simulado e permissões | Alissom Rodrigues | Done |
| 3627 | Criar entidade e migration de consentimento | Alissom Rodrigues | Done |
| 3628 | Implementar service e endpoints de consentimento | Leonardo Ferreira | Done |
| 3629 | Criar formulário/botão web de consentimento | Raiff Telecio | Done |
| 3630 | Integrar consentimento no detalhe do candidato | Raiff Telecio | Done |
| 3631 | Testar duplicidade, ausência de candidato e status inválido | Leonardo Ferreira | Done |
| 3632 | Validar fluxo de consentimento e erros | Antonio Lins | Done |

#### PBI 17 — RF11 — Azure #3633 — Doing; 6/7 Tasks; estimativa 17h

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3634 | Refinar regra de vagas/duplicidade e estratégia transacional concorrente | Alissom Rodrigues | Done |
| 3635 | Criar vínculo/entidade de participante incluído e migration | Leonardo Ferreira | Done |
| 3636 | Implementar inclusão transacional validando elegibilidade, consentimento e limite | Leonardo Ferreira | Done |
| 3637 | Criar endpoint de inclusão e respostas de conflito | Leonardo Ferreira | Done |
| 3638 | Criar ação e feedback de inclusão na tela do candidato | Raiff Telecio | Done |
| 3639 | Integrar ação de inclusão e atualizar status/listagem | Raiff Telecio | Done |
| 3640 | Criar teste de integração de limite e concorrência | Leonardo Ferreira | Doing |

O código atual faz transação e lock pessimista no estudo, e a suíte possui testes unitários/API com mocks. Não foi comprovado teste de integração sob concorrência real; mocks não substituem a validação PostgreSQL/Testcontainers indicada pela Task #3640.

#### PBI 18 — RF02 — Azure #3693 — Doing; 2/6 Tasks; sem estimativa

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3694 | Definir contrato de login mobile e configurar URL da API por ambiente | Joaquim Laureano | Doing |
| 3695 | Criar cliente HTTP e serviço de autenticação do app mobile | Joaquim Laureano | Doing |
| 3696 | Implementar tela de login com e-mail/senha, validação e mensagens de erro | Joaquim Laureano | Done |
| 3697 | Guardar token com segurança, proteger rotas do participante e implementar logout | Joaquim Laureano | Doing |
| 3698 | Atualizar testes mobile para login real | Joaquim Laureano | Doing |
| 3699 | Validar login/logout mobile contra API real e registrar evidências | Antonio Lins | Done |

Quatro Tasks (#3694, #3695, #3697 e #3698) estavam `Doing` no relatório. A tela de login e a Task #3699 `Done` não provam que o fluxo completo foi integrado. O código mobile verificado mantém `mockAuth`.

#### PBI 19 — RF17/RF18 — Azure #3700 — Doing; 4/5 Tasks; sem estimativa

| Task Azure | Tarefa | Responsável | Estado no relatório |
|---:|---|---|---|
| 3701 | Alinhar telas do participante ao protótipo e definir campos | Joaquim Laureano | Done |
| 3702 | Criar lista de estudos com estados carregando, vazio e erro | Joaquim Laureano | Done |
| 3703 | Criar estrutura de Minhas Visitas com estados vazio e erro | Joaquim Laureano | Done |
| 3704 | Criar testes dos componentes das telas do participante | Joaquim Laureano | Done |
| 3705 | Validar Meus Estudos e Minhas Visitas em emulador/dispositivo | Leonardo Ferreira | Doing |

As telas usam dados fictícios locais. Não marcar RF17/RF18 como requisitos completos e integrados à API com base neste PBI.

</details>

**Qualidade e colaboração:** o relatório lista tarefas de validação de Antonio como `Done` (#3594, #3608, #3616, #3624, #3632 e #3699) e atividades de testes de outros integrantes (#3593, #3601, #3607, #3623, #3631 e #3640). Esses estados registram trabalho no Azure, mas não substituem os resultados de execução listados na seção 5 nem comprovam cobertura. Uma proposta anterior de PBI exclusivo de auditoria de testes da Sprint 1 não aparece no recorte e não foi acrescentada como item executado.

**Burndown Sprint 2 — imagem recebida:**

![Burndown da Sprint 2 (27/10/2026 a 09/11/2026)](imagens/Burndown_sprint2.png)

**Leitura do gráfico:** o trabalho restante cai de aproximadamente 490 para 120 em 28/10 e depois diminui gradualmente até perto de zero em 09/11. O painel mostra `0%` concluído, `0` restante e variação de escopo `-490`; os indicadores precisam ser reconciliados com os dados do Azure. **[PENDENTE DE EVIDÊNCIA — confirmar o relatório e registrar a análise formal de planejado versus realizado com a equipe.]**

**Revisão da Sprint 2:** o estado atualmente verificado inclui a integração da UI web autenticada de RF06 à API, incorporada posteriormente pelo PR #56; o modo demonstrativo continua usando mocks, assim como o mobile. **[PENDENTE DE EVIDÊNCIA — review/aceite da sprint, impedimentos encontrados e ações de melhoria definidas para a sprint seguinte não constam no material fornecido; validar com a equipe.]**

## 8. Evidências, versão, tag e GitHub Release

### Versão verificada e identificação formal

| Campo | Estado observado em 10/11/2026 |
|---|---|
| Commit backend/mobile examinado | `32740289ea8f1afc4c79482ef28a1d873d3699b6` |
| Commit com integração RF06 verificado | `dd659cd` (merge do PR #56; implementação `a8a7d71`) |
| Branch deste documento | `docs/release1` |
| Tag local `release1` | Não encontrada |
| GitHub Release associada | Não confirmada; a consulta remota não retornou dados acessíveis neste ambiente |
| Data formal da entrega | Não confirmada |
| Referência principal com integração RF04 | Commit `3b4bc17` aparece no histórico local; isso não identifica a release nem comprova aprovação histórica |

Não criar tag ou GitHub Release até a equipe aprovar o commit de entrega e confirmar as evidências. Após a aprovação, criar a tag anotada `release1` apontando para o commit efetivamente avaliado, publicá-la e criar a GitHub Release associada, com resumo, resultados de teste e link para este README. Registrar aqui o hash e as URLs reais após a publicação; não usar o `HEAD` atual automaticamente.

### Roteiro de apresentação

1. Iniciar PostgreSQL, backend e web conforme o [README principal](../../README.md); usar somente contas e dados fictícios.
2. Demonstrar login web e uma tentativa inválida; mostrar permissões por perfil.
3. Demonstrar cadastro/consulta de estudo, critérios, mudança de estado, candidato, avaliação, consentimento simulado e inclusão.
4. Demonstrar RF06 em uma sessão autenticada, criando/atualizando visita e atividade e verificando persistência após recarregar; diferenciar esse fluxo da sessão demonstrativa, que usa dados locais.
5. Abrir o mobile e identificar explicitamente os dados/autenticação como simulados; RF17/RF18 não são integração funcional.
6. Exibir resultados de testes e relatórios locais; explicar que não estão associados à tag até sua criação.

### Pendências para fechar o registro histórico

- [ ] Confirmar commit, data de entrega, tag `release1` e GitHub Release.
- [ ] Adicionar capturas reais de sucesso e erro/validação para web e, se apresentado, mobile demonstrativo.
- [x] Confirmar que “João Gabriel” e “João Caetano” são o mesmo integrante: João Gabriel Caetano de Aquino Silva.
- [ ] Confirmar estados finais das Tasks Sprint 2 no Azure, especialmente #3602, #3640, #3694, #3695, #3697, #3698 e #3705.
- [ ] Obter a ata/revisão, impedimentos e ações de melhoria das duas sprints.
- [ ] Validar os indicadores e a análise dos dois burndowns no Azure DevOps.
- [ ] Adicionar teste E2E para o fluxo web/API de RF06 e executar teste concorrente real de RF11 antes de declarar esses pontos integralmente validados.
- [ ] Corrigir/configurar o lint mobile e investigar os timeouts observados.
- [ ] Vincular uma execução de GitHub Actions e os relatórios ao commit/tag aprovado.