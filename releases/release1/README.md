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

A proposta da Release 1, intitulada **“Estrutura e recrutamento”**, abrange as Sprints 1 e 2:
 - configurar repositório e arquitetura;
 -  estabelecer backend, web e mobile; 
 - implementar RF01–RF11;
 -  criar protótipos navegáveis; 
 - integrar as telas web ao backend;
 -  e testar/corrigir defeitos.

O resultado esperado é uma aplicação web funcional que permita cadastrar um estudo, avaliar candidatos e incluir participantes.

**Veredito: o objetivo principal está implementado**, incluindo o fluxo web/API de RF06 para sessões autenticadas: cadastrar estudos, critérios e visitas previstas, registrar candidatos, avaliar elegibilidade, registrar consentimento simulado e incluir candidatos com persistência no backend. O modo demonstrativo de visitas continua usando dados locais. 

## 2. Requisitos da release

A tabela registra a situação encontrada no código do repositório para o escopo planejado até RF11. As 22 capturas web de RF01–RF11 estão presentes em `releases/release1/imagens/` e referenciadas na seção 3. Falta associar formalmente os resultados à versão identificada pela tag `release1` e conferir o conteúdo das evidências com a equipe.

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
| RF10 | Registrar consentimento simulado do candidato | Implementado para o aceite na web/API | A web registra e consulta o aceite simulado na API. O backend também admite uma requisição opcional com `decision` (`ACEITO`/`RECUSADO`) e `note`, mas a interface web verificada usa o POST sem corpo, registrando somente o aceite. Não equivale a consentimento legal. |
| RF11 | Incluir candidatos elegíveis com consentimento, respeitando o limite de vagas | Implementado; teste de concorrência real pendente | Backend transacional valida estudo/candidato, avaliação mais recente, consentimento, duplicidade e limite. `StudyRepository.findByIdForUpdate` usa bloqueio pessimista. Os testes verificados usam repositórios simulados; não foi encontrado teste concorrente contra PostgreSQL. O relatório do Azure registrava PBI 17 `Doing` (6/7 Tasks) e Task #3640 `Doing`; isso é compatível com a pendência de validação de concorrência, não prova falha da implementação. |

RF17 e RF18 foram adiantados como telas prototipadas com dados locais, fora da entrega funcional prevista para a Release 1; não estão integrados à API. RF12–RF16 e RF19–RF22 não fazem parte do escopo de implementação integral desta release. Diagramas ou telas de protótipo não são evidência de requisito integrado.

## 3. Funcionalidades entregues e evidências das interfaces

Esta seção reúne as funcionalidades da Release 1 e as capturas de **sucesso** e **erro/validação** coletadas na aplicação web. As 22 imagens de RF01–RF11 estão presentes na pasta `releases/release1/imagens/` e referenciadas abaixo, com dois registros por requisito. Os registros utilizam dados fictícios. Antes da publicação, a equipe deve conferir se cada imagem corresponde ao comportamento da versão escolhida para a tag `release1`.

| Requisito | Funcionalidade demonstrada | Evidências nesta seção |
|---|---|---|
| **RF01** | Gerenciamento de usuários: listagem/cadastro e validações | Sucesso e validação |
| **RF02** | Autenticação web com JWT; credenciais inválidas | Sucesso e erro |
| **RF03** | Restrição de rotas e ações por perfil | Acesso permitido e negado |
| **RF04** | Cadastro e gerenciamento de estudos | Listagem e validação |
| **RF05** | Critérios de inclusão/exclusão dos estudos | Listagem e validação |
| **RF06** | Visitas previstas e atividades do protocolo | Listagem e validação |
| **RF07** | Mudança controlada dos estados dos estudos | Sucesso e transição não permitida |
| **RF08** | Cadastro e consulta de candidatos vinculados ao estudo | Sucesso e validação |
| **RF09** | Registro da avaliação de elegibilidade e consulta ao histórico | Sucesso e validação |
| **RF10** | Registro e consulta do consentimento simulado | Sucesso e validação |
| **RF11** | Inclusão de candidato elegível com consentimento e vagas | Sucesso e bloqueio por regra de negócio |

> **Critério para interpretar as imagens:** uma captura mostra o comportamento visível da interface no momento do teste. A persistência deve ser validada também por consulta após atualização da página ou novo login, e os resultados dos testes automatizados são apresentados na seção 5. A documentação não inclui tokens JWT, senhas reais ou dados clínicos reais.

### 3.1 RF01 — Gerenciamento de usuários

O módulo web permite ao administrador cadastrar, listar, consultar e gerenciar usuários, conforme as permissões do sistema.

**Cadastro/listagem de usuários — sucesso**

![RF01 — usuários: fluxo de sucesso](imagens/rf01-usuarios-sucesso.png)

**Validação de formulário ou cadastro de usuários**

![RF01 — usuários: validação](imagens/rf01-usuarios-validacao.png)

### 3.2 RF02 — Login e autenticação

A interface web autentica usuários pela API e controla a sessão no cliente. O logout web encerra a sessão local, mas não revoga o JWT no servidor. A autenticação do aplicativo mobile permanece simulada na versão documentada.

**Login válido — sucesso**

![RF02 — login realizado com sucesso](imagens/rf02-login-sucesso.png)

**Credenciais inválidas — erro apresentado pela interface**

![RF02 — erro de credenciais inválidas](imagens/rf02-login-credenciais-invalidas.png)

### 3.3 RF03 — Controle de permissões

Os menus, rotas e ações web são apresentados conforme o perfil autenticado, com autorização adicional verificada pela API.

**Perfil autorizado — acesso permitido**

![RF03 — acesso permitido](imagens/rf03-permissao-acesso.png)

**Perfil sem permissão — acesso negado**

![RF03 — acesso negado](imagens/rf03-permissao-negada.png)

### 3.4 RF04 — Cadastro e gestão de estudos

O módulo permite cadastrar, consultar e atualizar estudos, informando dados de protocolo e limite de participantes. A interface autenticada utiliza a API real.

**listagem de estudos**
![RF04 - estudos: fluxo de sucesso](imagens/rf04-estudos-sucesso.png)


**Validação de formulário ou cadastro de estudo**
![RF04 - estudos: validação](imagens/rf04-estudos-validacao.png)


### 3.5 RF05 — Critérios de inclusão e exclusão

O módulo permite cadastrar, consultar, editar e ordenar critérios de elegibilidade vinculados ao estudo, com persistência na API.

**Listagem de critérios**
![RF05 - Critérios: listagem](imagens/rf05-criterios-sucesso.png)


**Validação de formulário de critério**
![RF05 - critérios: validação](imagens/rf05-criterios-validacao.png)


### 3.6 RF06 — Visitas previstas e atividades

A interface autenticada permite criar e consultar visitas previstas e atividades do protocolo, integradas à API. **Não confundir com agendamentos individuais de participantes**, que são objeto do RF12 e pertencem à Release 2. No modo DEV, a interface pode utilizar dados locais.

**Consulta de visitas previstas**
![RF06 - visitas: consulta](imagens/rf06-visitas-sucesso.png)


**Validação de formulário de visita**
![RF06 - visitas: validação](imagens/rf06-visitas-validacao.png)


### 3.7 RF07 — Gerenciamento dos estados dos estudos

As transições de estado seguem a sequência prevista e são validadas pelo backend. A interface apresenta somente as ações permitidas para o estado atual e o perfil autorizado.

**Transição permitida — sucesso**

![RF07 — alteração de estado concluída](imagens/rf07-transicao-sucesso.png)

**Transição inválida ou indisponível — validação/bloqueio**

![RF07 — bloqueio de transição inválida](imagens/rf07-transicao-invalida.png)

### 3.8 RF08 — Cadastro de candidatos por estudo

O COORDENADOR pode cadastrar candidatos com identificadores e nomes fictícios; a listagem recupera os registros pela API. O backend controla a unicidade do identificador dentro de cada estudo.

**Candidato cadastrado e exibido na lista — sucesso**

![RF08 — cadastro e listagem de candidatos](imagens/rf08-candidatos-sucesso.png)

**Identificador repetido ou formulário inválido — validação**

![RF08 — validação do cadastro de candidato](imagens/rf08-candidatos-validacao.png)

### 3.9 RF09 — Avaliação de elegibilidade

O COORDENADOR registra respostas aos critérios do estudo; o backend calcula o resultado oficial (`ELEGIVEL`, `INELEGIVEL` ou `PENDENTE`) e disponibiliza o histórico de avaliações. A interface permite consultar esse resultado persistido.

**Resultado de elegibilidade registrado — sucesso**

![RF09 — avaliação elegível e histórico oficial](imagens/rf09-elegibilidade-sucesso.png)

**Validação ou resultado impeditivo — evidência**

![RF09 — validação ou avaliação inelegível](imagens/rf09-elegibilidade-validacao.png)

### 3.10 RF10 — Consentimento simulado

O sistema registra e consulta o **aceite fictício** do candidato, incluindo a data do registro. No fluxo web documentado, a ação registra o aceite padrão; funcionalidades adicionais de decisão/observação disponíveis no backend não devem ser apresentadas como se estivessem disponíveis nesse formulário web.

**Aceite simulado registrado — sucesso**

![RF10 — consentimento fictício registrado](imagens/rf10-consentimento-sucesso.png)

**Confirmação obrigatória ou tentativa inválida — validação**

![RF10 — validação do consentimento](imagens/rf10-consentimento-validacao.png)

### 3.11 RF11 — Inclusão de participantes

O COORDENADOR solicita a inclusão de candidato com avaliação oficial elegível, consentimento aceito e vaga disponível. A operação efetiva é transacional no backend; a web consulta os participantes incluídos e apresenta o registro persistido, separadamente do status cadastral `CADASTRADO`.

**Participante incluído — sucesso**

![RF11 — inclusão de participante confirmada](imagens/rf11-inclusao-sucesso.png)

**Bloqueio por pré-requisito ou regra de negócio**

![RF11 — inclusão bloqueada por regra de negócio](imagens/rf11-inclusao-regra-negocio.png)

**Limite desta evidência:** as capturas demonstram o comportamento da interface, mas não substituem o teste de concorrência real contra PostgreSQL previsto na Task #3640, descrito como pendente na seção 6.

## 4. Arquitetura e stack tecnológica

O estado implementado consultado está organizado em um monorepositório com backend, aplicação web e aplicação mobile:

- **Backend:** Java 21 e Spring Boot 3.3.5; API REST, Spring Security, autenticação JWT, Spring Data JPA, Flyway e PostgreSQL 16. A API é documentada com OpenAPI/Swagger UI.
- **Web:** React 19.3.1, TypeScript 5.9.3 e Vite 8.3.4; autenticação, usuários e estudos consomem a API.
- **Mobile:** React Native 0.88.0, Expo ~58.0.16 e React 19.3.0; protótipo demonstrativo com dados/autenticação simulados, ainda sem integração funcional com a API.

O backend utiliza Controllers, Services e Repositories, com DTOs para transferência e validação de dados. O Docker Compose disponibiliza PostgreSQL 16 na porta local 5433; o backend aplica as migrações Flyway. O fluxo web integrado usa HTTP/JSON e autenticação JWT Bearer. Para RF06, sessões autenticadas usam a API persistente; a sessão demonstrativa permanece baseada em dados locais.

Versões conferidas nos manifests do estado atual: Java 21, Spring Boot 3.3.5, PostgreSQL 16, Node especificado em `web/.nvmrc`, React 19.3.1/TypeScript 5.9.3/Vite 8.3.4 na web, e Expo ~58.0.16/React Native 0.88.0/React 19.3.0 no mobile. O POM declara JaCoCo 0.8.12 e gate de 80% das linhas. Não há Maven Wrapper versionado.

**Decisões técnicas e evolução em relação ao plano:** a arquitetura inicial documentada por Leonardo em `80546a5` (17/10), complementada pelo diagrama em `604fdd5` (26/10), foi mantida no código examinado: monorepositório com clientes web/mobile separados, backend Spring Boot único, API REST, pacotes por funcionalidade e camadas Controller → Service → Repository com DTOs. A Sprint 2 ampliou o modelo de domínio e as regras transacionais dentro dessa estrutura.

| Período / decisão | Evolução verificada e finalidade | Evidência no Git |
|---|---|---|
| Sprint 1 — concretização da arquitetura | Implementação da base de autenticação JWT, usuários, estudos e persistência relacional com JPA/PostgreSQL/Flyway; a integração web de login e usuários passou a consumir a API | `b0b9314`, `52ca694`, `8e8c305` e `6ad9c30`; backend integrado pelo PR #18 e web pelo PR #19 em 26/10 |
| Sprint 1 — qualidade automatizada | Inclusão de testes backend e JaCoCo e de CI com lint, testes e build web, mantendo as aplicações separadas no monorepositório | `7df1fd5` e `6afc802` (26/10) |
| Sprint 2 — expansão por funcionalidade | Acréscimo de critérios e transições de estudo, candidatos, avaliações/respostas, consentimento, inclusão e visitas previstas; evolução do banco por migrations versionadas | `ed619ba`, `47e93d7`, `b3d02a2`, `372bae9`, `b48ae7e`, `a27c503` e `7fd9be1` |
| Sprint 2 — integridade da inclusão | Inclusão de participante em uma transação com bloqueio pessimista do estudo e validações de elegibilidade, consentimento, duplicidade e vagas | `a27c503` (08/11), em `IncludedParticipantService` e `StudyRepository`; a comprovação de concorrência real continua pendente |
| Sprint 2 — evolução da elegibilidade | Introdução do resultado `PENDENTE`, com atualização das regras, restrições do banco e testes | `f13e1c0` (07/11), migration V8 e `EligibilityEvaluationService` |
| Limite da implementação dos clientes | Web avançou na integração REST; mobile permaneceu demonstrativo. A integração autenticada de visitas web/API foi incorporada em 10/11, após o encerramento da Sprint 2 | Estudos: `7ce1399` / PR #23 (merge em 28/10); visitas: `a8a7d71` / PR #56 (`dd659cd`, 10/11) |

O diff de `ed9046a` (26/10) remove apenas a versão explícita do driver PostgreSQL no POM. Apesar de sua mensagem mencionar JPA/MongoDB, ele não comprova troca do banco ou retirada de JPA; não foi identificado nesse registro um desvio da arquitetura relacional planejada. As versões acima descrevem o estado examinado, sem evidência de uma migração de stack nas duas sprints. A associação desta evolução à versão formal entregue ainda depende da definição da tag `release1`.

O workflow [.github/workflows/ci.yml](../../.github/workflows/ci.yml) define lint, testes e build web, além de `mvn verify` para o backend quando o POM existe; não possui job mobile. O arquivo ainda contém comentários antigos que dizem que o backend não tem `pom.xml`, embora ele exista e o job Maven esteja ativo. Não foi possível confirmar uma execução remota da CI para uma tag Release 1.

Para mais detalhes, consultar o [README principal](../../README.md) e o documento de [organização e padrões](../../docs/organizacao-e-padroes.md).

**Limitações verificadas em relação à proposta:** RF06 está integrado à API no fluxo autenticado, mas não possui teste E2E dedicado; o logout web é local, sem revogação do JWT no servidor; mobile usa mocks e não está integrado; o teste de concorrência real de RF11 não foi comprovado. A matriz planejada registrada no [README principal](../../README.md) permite cadastro/edição de estudos por ADMIN e PESQUISADOR, assim como o backend atual. **[PENDENTE DE CONFIRMAÇÃO — conferir essa matriz com o documento acadêmico original antes de afirmar divergência de permissão.]** As suítes automatizadas executadas estão descritas abaixo, mas não estão associadas a uma tag.

## 5. Testes e cobertura

**Relatório das contribuições backend de Leonardo:** [resultados por classe e cobertura dos serviços](evidencias/testes-leonardo/README.md), com [registro da execução](evidencias/testes-leonardo/execucao.md) no commit `ea5bb2d6d67468a671f82c5edd1a81485b424f62`. A nova execução aprovou 241 testes; o recorte dos oito serviços relacionados apresentou 230/291 linhas cobertas (79,04%), abaixo de 80%, embora o gate agregado do POM tenha passado. O relatório não atribui autoria exclusiva de testes compartilhados. [Passo a passo para reproduzir](../../docs/roteiro-testes-leonardo.md).

**Correção de cobertura em 11/11/2026:** nove testes adicionais de `VisitActivityService` cobrem criação, ordem automática, vínculo com visita/estudo, listagem, atualização e rejeições por ausência/duplicidade. A suíte passou com **250 testes, zero falhas, erros ou ignorados**. Nos mesmos oito serviços, a cobertura subiu para **269/291 linhas (92,44%)**; `VisitActivityService` passou de 0/39 para 39/39. Os dez serviços de `auth`, `user`, `study`, `criteria`, `candidate` e `visit` somam **315/337 (93,47%)**. O agregado foi **630/652 (96,63%)**, com gate aprovado. [Relatório complementar](evidencias/testes-leonardo-20261111/README.md) e [registro/log da execução](evidencias/testes-leonardo-20261111/execucao.md). O código testado é `9aa91f5` mais o teste local preservado em snapshot com hashes. Esta complementação ocorreu após as Sprints 1 e 2; não conclui as Tasks de QA transferidas nem substitui a identificação formal da versão entregue. O relatório anterior foi mantido como histórico.

Não há tag `release1` para vincular estes resultados à entrega histórica. As verificações do backend e mobile abaixo foram executadas em 10/11/2026 neste clone; a validação web da implementação RF06 foi executada no commit `dd659cd` (Windows). Portanto, descrevem estados de código consultados, não uma validação da versão formal da release.

| Indicador | Resultado |
|---|---|
| Versões examinadas | Backend/mobile: commit `32740289ea8f1afc4c79482ef28a1d873d3699b6`; integração web RF06: merge `dd659cd` (PR #56); nenhuma tag `release1` local |
| Ambiente e data | Windows, 10/11/2026; Java 21, Node da versão indicada em `web/.nvmrc` |
| Backend — testes | `mvn -f backend\pom.xml "-DforkCount=1" verify` — BUILD SUCCESS; 241 testes, 0 falhas, 0 erros, 0 ignorados |
| Backend — JaCoCo | 590/660 linhas cobertas (89,39%); 126/144 branches (87,50%). Gate configurado de 80% das linhas passou. Métrica agregada do bundle, com somente a classe de entrada excluída; não representa isoladamente RF01–RF11 nem uma seleção rigorosa de código de negócio. |
| Web — testes | No merge `dd659cd` (`main`): `npm test` — 211 testes Vitest aprovados; `node --test tests/*.test.mjs` — 59 aprovados; total 270, sem falhas |
| Web — qualidade | No merge `dd659cd`: `npm run lint` — aprovado; `npm run build` — aprovado (`tsc -b` + Vite 8.3.4). Em nova execução local compartilhada por Raiff em 10/11/2026, ambos também passaram. |
| Mobile — testes | `npm run test:ci` — 4 suítes, 21 testes aprovados na execução repetida; cobertura de linhas 90%. Uma execução anterior em paralelo com validações web teve 3 timeouts; a repetição isolada passou. Dados/autenticação testados são simulados. |
| Mobile — lint | `npm run lint` não passou: `expo lint` tentou configurar o ESLint automaticamente e terminou com erro de verificação da versão/configuração. Não há resultado de lint mobile aprovado. |
| Relatórios locais | `backend/target/site/jacoco/` e `backend/target/surefire-reports/`; gerados localmente e não versionados/publicados |
| Integração/E2E | Testes de API usam Spring MVC Test e serviços/repositórios simulados; não equivalem a E2E contra PostgreSQL. Não foi identificada uma suíte E2E automatizada web/mobile. |
| GitHub Actions | Workflow local definido em `.github/workflows/ci.yml`; execução remota associada a `release1` não confirmada neste ambiente |

### Como reproduzir os testes

#### Web

Requisitos: Node.js 24 ou superior e npm compatível com o projeto. Para rodar o sistema localmente, comece pelo [passo 1: verificar os pré-requisitos](../../README.md#51-verificar-os-pré-requisitos) e siga as instruções de banco, backend e web no README principal.

```bash
cd web
npm ci
npm run lint
npm test
npm run build
```

No merge `dd659cd`, testes, lint e build web foram aprovados conforme os resultados acima.

#### Evidência complementar — validação web executada por Raiff em 10/11/2026

Durante a preparação da documentação da Release 1, Raiff executou os comandos abaixo na pasta `web/`, em ambiente Windows/PowerShell, e compartilhou capturas dos terminais:

| Comando / verificação | Resultado observado | Evidência fornecida |
|---|---|---|
| `npm test` — Vitest | **37 arquivos** de teste aprovados; **211 testes aprovados** | Captura do terminal com `Test Files 37 passed (37)` e `Tests 211 passed (211)` |
| `npm test` — testes nativos Node.js | **59 testes aprovados**, 0 falhas, 0 cancelados e 0 ignorados | Captura do terminal com `tests 59`, `pass 59`, `fail 0` |
| **Total da execução web** | **270 testes aprovados**, sem falhas reportadas | Soma dos dois resultados anteriores, executados no fluxo de `npm test` |
| `npm run lint` | **Aprovado:** o ESLint terminou sem reportar erros e retornou ao prompt | Captura do terminal após `eslint .` |
| `npm run build` | **Aprovado:** TypeScript (`tsc -b`) e Vite 8.3.4 finalizaram a compilação de produção; 112 módulos transformados | Captura do terminal com `built in 749ms` e os artefatos em `dist/` |

Esses resultados são **observações das execuções locais compartilhadas por Raiff**, e não uma garantia de que o mesmo resultado já está vinculado a uma tag ou a uma execução remota de CI. O hash da revisão testada não foi capturado junto aos logs; portanto, para associar formalmente essa evidência à entrega final, registrar o commit escolhido para `release1` e repetir ou conferir o pipeline correspondente.

Os testes web abrangem, entre outros cenários, autenticação, controle de acesso, usuários, estudos, candidatos e fluxos de recrutamento. A aprovação dos comandos não substitui testes ponta a ponta contra banco real para todos os requisitos, nem resolve as pendências de QA listadas na seção 6.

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
| Capturas de interface | As 22 imagens web de RF01–RF11 constam deste pacote e estão referenciadas na seção 3. Ainda é necessário revisar seu conteúdo com os responsáveis e confirmar sua publicação na versão final da tag `release1`. |
| Registro de recusa/observação na interface de RF10 | O endpoint de backend aceita `decision` e `note`, mas o fluxo web verificado registra somente o aceite padrão (POST sem corpo). Não apresentar captura de recusa/observação como funcionalidade web entregue. |
| Identificação da versão | Não há tag `release1` local; commit e relatórios atuais não podem ser tratados como a versão histórica avaliada. |
| GitHub Release e CI remota | Não foi possível confirmar publicação ou execução remota neste ambiente. O workflow local existe; sua configuração ainda contém comentário obsoleto sobre inexistência de `backend/pom.xml`. |
| Revisões e impedimentos | O material fornecido não registra ata/review, impedimentos ou melhorias decididas. Não afirmar que não houve; obter confirmação dos integrantes. |
| Planejamento Sprint 1 e estado final das tarefas | O plano da Sprint 1 não registra os estados finais das tarefas nem IDs Azure. “João Gabriel” no planejamento e “João Caetano” no relatório da Sprint 2 são o mesmo integrante: João Gabriel Caetano de Aquino Silva. |
| Métrica de cobertura da disciplina | JaCoCo agregado do clone passou o gate de 80%, mas inclui os pacotes do backend e não é uma medição isolada do escopo de negócio da Release 1. Não atribuir o percentual à tag ausente. |
| Lint mobile e estabilidade do teste | `npm run lint` falhou ao configurar/verificar ESLint; uma primeira execução dos testes teve timeouts, enquanto a repetição passou. Investigar antes de declarar lint aprovado ou suite estável. |

O relatório Azure referido no material fornecido é um recorte, não uma confirmação do estado final em 09/11/2026. A classificação de requisito nesta documentação considera separadamente o código/testes verificados no commit atual.

## 7. Processo de desenvolvimento

### 7.1 Sprint 1 — planejamento, equipe, burndown e revisão

**Período:** 13/10/2026–26/10/2026. 

**Planejamento:** 9 PBIs, 73 Tasks e 119,5 horas estimadas. 

**Objetivo:** estabelecer arquitetura e estrutura inicial, configurar backend, web e mobile, iniciar RF01–RF04 e criar protótipos navegáveis.

OBS.: Os PBIs foram criados usando templade de EPIC, por inexperiência da equipe com a ferramenta azure DevOps, então, não é possivel ver as PBIs criadas na aba Sprints -> Backlog, mas é possivel ver na aba Boards.


**PBIs criadas pra a sprint 1:**

![PBIs sprint 1](imagens/PBIs_sprint1.png)


**Papéis e contribuições planejadas:**

| Integrante (grafia do plano) | Papel e contribuições planejadas |
|---|---|
| Leonardo | Gerente/líder técnico; arquitetura, padrões, API, integração, decisões, revisões e acompanhamento. |
| Alissom | Backend; regras de negócio, modelagem/persistência, serviços, endpoints REST e testes backend. |
| Raiff | Web — usuários/autenticação; telas, login, rotas protegidas, integração e testes de componentes. |
| João Gabriel Caetano de Aquino Silva | Web — estudos/layout; telas, layout, integração e testes de componentes. No material da Sprint 1 aparece abreviado como “João Gabriel”. |
| Joaquim | Mobile; estrutura React Native/Expo, navegação, protótipos, testes e documentação. |
| Antonio | QA/DevOps; testes, cobertura, CI, evidências e documentação. |

Testes, documentação e revisão de código são responsabilidades compartilhadas. A tabela abaixo registra **tarefas e estimativas planejadas**.

<details>
<summary> (Clique para ver mais) Backlog detalhado da Sprint 1 — 9 PBIs e 73 Tasks planejadas</summary>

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


**Imagens das tasks que foram concluidas na sprint 1:**

![Tasks realizadas na sprint 1 (13/10/26 - 26/10/26)](imagens/Sprint1_part1.png)
![Tasks realizadas na sprint 1 (13/10/26 - 26/10/26)](imagens/Sprint1_part2.png)
![Tasks realizadas na sprint 1 (13/10/26 - 26/10/26)](imagens/Sprint1_part3.png)

**Estado técnico da sprint:** Como demostrado na imagem, todas as tasks propostas para sprint 1 foram concluidas.

**Burndown Sprint 1:**

![Burndown da Sprint 1 (13/10/2026 a 26/10/2026)](imagens/Burndown_sprint1.png)

**Leitura do gráfico:** a linha de trabalho restante permanece próxima de 120 até 22/10 e cai para perto de zero no encerramento, enquanto a linha ideal desce gradualmente. Houve demora para inicia as tasks por parte de alguns membros do time, outrora houve falta de atualizações diarias de progresso nas tasks, resultando do declemento acentuado de horas no ultimo dia da sprint. Todavia, vale resaltar que foi o inicio do uso da ferramenta, e metodologia de trabalho, por maioria da equipe.

**Fechamento da Sprint 1 — entregas integradas e limites do aceite**

O histórico identifica as entregas incorporadas ao repositório até 26/10. Os merges evidenciam integração ao código compartilhado; o aceite formal em Sprint Review, sua data e os participantes não estão registrados nos commits consultados.

| Entrega no fechamento | Evidência | Situação |
|---|---|---|
| Estrutura, arquitetura, padrões e documentação inicial | `63c4dde`, `80546a5`, `d1f2f28`, `604fdd5`; PR #20 | Integrados na Sprint 1 |
| Backend de usuários, autenticação e estudos | PR #18 (`5643e89`, 26/10) | Base backend incorporada; não comprova por si só todos os critérios de aceite |
| Web de usuários/login e controle de acesso | PRs #8, #10, #11, #13, #14, #15, #16 e #19 | Formulários, sessão, permissões, logout local e integração de usuários/login incorporados |
| Web de estudos | PRs #9 e #12 | Listagem e formulário incorporados; integração à API ocorreu em `7ce1399` (27/10), com merge pelo PR #23 em 28/10, na Sprint 2 |
| Base mobile, navegação, protótipo e testes | PRs #2, #17 e #22; `465d695` e `93d0742` | Estrutura demonstrativa incorporada; não representa autenticação ou dados integrados à API |
| Testes e integração contínua | `7df1fd5`, `fd1dc65`, `12e10df` e `6afc802` | Testes backend/web e CI adicionados; resultados posteriores não devem ser atribuídos automaticamente ao fechamento da sprint |

**Impedimentos e dificuldades registrados:** o relato do responsável na análise do burndown aponta início tardio de algumas Tasks, atualizações de progresso concentradas no fim e adaptação da equipe ao Azure/metodologia. Esses fatos de processo vêm do relato, pois commits não registram atualizações do Azure. No código, os ajustes de JWT (`8e8c305`), dos testes ao login real (`12e10df`) e da dependência PostgreSQL (`ed9046a`) mostram correções no encerramento; não permitem medir isoladamente o tempo de bloqueio. A integração web de estudos ultrapassou o período da Sprint 1, conforme PR #23.

**Melhorias efetivamente aplicadas na Sprint 2**

| Ação aplicada | Evidência e resultado observado |
|---|---|
| Ampliar a execução da CI para pushes de todas as branches | Leonardo alterou o gatilho de `push` de `main` para `**` em `5b6f1ee` (04/11), permitindo validações nas branches de trabalho; PRs já eram cobertos pelo workflow |
| Explicitar PBI e Task no modelo de PR | Leonardo ajustou o cabeçalho do template em `59fb3ab` (08/11), de US para `PBI-XX_Task #XXX`, facilitando a ligação entre alteração e planejamento |
| Completar a integração de estudos iniciada na Sprint 1 | `7ce1399` (27/10) e merge #23 (28/10) incorporaram o consumo da API pela web |
| Ampliar testes junto às regras de recrutamento | Commits `f13e1c0`, `f177e2a`, `7d1c7d2`, `6c912b6` e `e590cd4` acrescentaram ou reforçaram testes de elegibilidade, transições, cadastro, consentimento e visitas |

Essas ações são comprovadas pelo histórico como melhorias executadas durante a Sprint 2. Não foi localizado registro que permita afirmar quando foram combinadas em retrospectiva. A atualização diária de Tasks e o início antecipado das atividades são encaminhamentos coerentes com o relato do burndown, mas sua adoção como acordo e seu cumprimento precisam ser confirmados pela equipe.



### 7.2 Sprint 2 — registro do Azure, implementação verificada, burndown e revisão

**Período:** 27/10/2026–09/11/2026. 

**Objetivo:** integrar RF04 web/API; avançar RF05–RF11 e suas validações; continuar login mobile e preparar telas de participante.

**Recorte do relatório Azure fornecido:** 10 PBIs, 63 Tasks (56 `Done`, 7 `Doing`); 103h estimadas nos oito PBIs que têm estimativa; PBIs 18 e 19 não têm estimativa. Não há horas consumidas ou estimativas por Task no relatório. As Tasks #3535 e #3541 aparecem como `DESCONSIDERAR` e não entram na contagem. O material identifica o arquivo `Sprint2_TEAM6_PBIs_e_Tasks.pdf` (20 páginas), que não está versionado neste repositório. Os estados são do relatório exportado, não confirmação do estado final em 09/11.

**Pessoas conforme papéis informados para a sprint:** Alissom gerente/líder técnico; Leonardo backend; Raiff web recrutamento; João Gabriel Caetano de Aquino Silva web estudos; Joaquim mobile; Antonio QA. Nas Tasks do relatório, este integrante aparece abreviado como **João Caetano**; “João Gabriel” e “João Caetano” são a mesma pessoa. Testes, documentação e revisão são compartilhados.

**Distribuição de Tasks no recorte do PDF:** Leonardo 18 (15 `Done`, 3 `Doing`); Alissom 13 (13/0); Raiff 9 (9/0); Joaquim 9 (5/4); João Gabriel Caetano de Aquino Silva (registrado como “João Caetano”) 8 (8/0); Antonio 6 (6/0). Os números referem-se às Tasks descritas no relatório, não ao esforço consumido.

**Fechamento e correção de responsabilidade — informação de Leonardo e capturas do Azure:** todas as Tasks da Sprint 2 foram concluídas, exceto as sete relacionadas abaixo, transferidas para a Sprint 3. Leonardo informou ter concluído todas as suas atribuições originais da Sprint 2. As Tasks #3602, #3640 e #3705 eram originalmente de Antonio (QA) e foram reatribuídas a Leonardo na Sprint 3; sua aparição com o nome de Leonardo no recorte não representa pendências de suas atribuições de backend na Sprint 2. Considerando as 63 Tasks listadas, o fechamento informado corresponde a **56 concluídas e 7 migradas**.

| Tasks migradas | Responsável na Sprint 2 | Responsável na Sprint 3 | Destino e estado exibidos nas capturas |
|---|---|---|---|
| #3602 — Verificar testes de API e componentes de visitas previstas | Antonio (QA), conforme esclarecimento de Leonardo | Leonardo Ferreira | PBI #3930 — Pendências de QA; Task `Doing`, PBI `To Do` |
| #3640 — Criar teste de integração de limite e concorrência | Antonio (QA), conforme esclarecimento de Leonardo | Leonardo Ferreira | PBI #3930 — Pendências de QA; Task `Doing`, PBI `To Do` |
| #3705 — Validar Meus Estudos e Minhas Visitas     em emulador/dispositivo | Antonio (QA), conforme esclarecimento de Leonardo | Leonardo Ferreira | PBI #3930 — Pendências de QA; Task `Doing`, PBI `To Do` |
| #3694, #3695, #3697 e #3698 — contrato, cliente HTTP, sessão segura e testes de login mobile real | Joaquim Laureano | Joaquim Laureano | PBI #3835 — RF17: Consultar estudos do participante no aplicativo mobile; Tasks `Doing`, PBI `To Do` |

As tabelas detalhadas abaixo preservam os estados e responsáveis exibidos no relatório exportado, para manter a rastreabilidade da fonte. Para interpretar o fechamento e a atribuição por sprint, aplicar a correção acima. A migração organiza o trabalho restante; não comprova execução dos testes de QA nem integração do mobile à API. As capturas foram fornecidas na conversa e ainda não possuem arquivos vinculados neste repositório.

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

O recorte do Azure registra a Task #3600 `Done` e a #3602 `Doing`. No fechamento informado por Leonardo, #3602 permaneceu pendente e foi migrada de Antonio para Leonardo na Sprint 3, sob o PBI #3930. Posteriormente, o commit `a8a7d71` integrou o fluxo autenticado da tela web à API e foi incorporado pelo merge `dd659cd` (PR #56). A suíte backend inclui testes API/serviço e a suíte web passou nesse merge; não foi identificado teste E2E dedicado para a integração UI/API.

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

As quatro Tasks #3694, #3695, #3697 e #3698 não foram concluídas na Sprint 2 e foram transferidas para a Sprint 3, mantendo Joaquim como responsável, sob o PBI #3835, conforme captura fornecida e esclarecimento de Leonardo. A tela de login e a Task #3699 `Done` não provam que o fluxo completo foi integrado. O código mobile verificado mantém `mockAuth`.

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

**Leitura do gráfico:** o trabalho restante parte de aproximadamente 490 em 27/10, cai para cerca de 120 em 28/10 e diminui gradualmente até perto de zero em 09/11. O painel do Azure mostra `0%` concluído, `0` restante e variação de escopo `-490`.

**Planejado versus realizado (dados do relatório exportado do Azure, 63 Tasks e 10 PBIs):**

| Indicador | Planejado | Realizado no fechamento | Observação |
|---|---:|---:|---|
| Tasks | 63 | 56 `Done` (88,9%) | 7 Tasks (11,1%) migradas para a Sprint 3 |
| PBIs | 10 | 6 `Done` (60%) e 4 `Doing` | `Doing`: PBI 12 (RF06), PBI 17 (RF11), PBI 18 (RF02 mobile) e PBI 19 (RF17/RF18) |
| Estimativa dos PBIs com horas | 103h (8 PBIs) | 72,5h em PBIs `Done` (70,4%) | PBI 12 (13,5h) e PBI 17 (17h) ficaram abertos por uma Task cada (#3602 e #3640); PBIs 18 e 19 não têm estimativa |
| Estimativa por Task | não registrada | não registrada | O relatório não traz horas por Task nem horas consumidas |

**Indicadores inconsistentes e como interpretá-los:**

| Indicador | Por que é inconsistente | Hipótese a confirmar no Azure |
|---|---|---|
| Valor inicial ≈ 490 | A soma das estimativas dos PBIs é 103h; o 490 não corresponde a essa soma. O relatório exportado não traz `Remaining Work` por Task, então a unidade e a composição do 490 não podem ser reconciliadas só com o material disponível. | O gráfico pode estar somando `Remaining Work` das Tasks (campo não exportado) ou outra unidade, como pontos ou contagem ponderada. |
| Queda de ≈490 para ≈120 em 28/10 | Queda de cerca de 75% em um dia, sem relação com a conclusão real das Tasks (a maior parte foi fechada ao longo da sprint). | Atualização em lote do campo de horas (por exemplo, zerar `Remaining Work` ou ajustar estimativas em massa) no início da sprint. |
| `0%` concluído e `0` restante | Os dois valores só são compatíveis se o trabalho tiver saído do escopo, não se tiver sido "queimado" como concluído. | O percentual é calculado sobre `Completed Work`, que não foi preenchido; as Tasks foram fechadas mudando só o estado. |
| Variação de escopo `-490` | Igual ao valor inicial inteiro, ou seja, todo o escopo aparece como removido. | Zerar o `Remaining Work` de Tasks fechadas, ou mover Tasks para outra iteração (as 7 migradas para a Sprint 3), é contabilizado como redução de escopo. |

**Conclusão da leitura:** o gráfico mostra que a equipe encerrou a sprint com o restante perto de zero, mas ele **não** serve como evidência de esforço realizado. As Tasks não têm horas planejadas nem consumidas, e o `Completed Work` não foi preenchido. A evidência confiável do realizado é a contagem de Tasks e PBIs por estado (tabela acima). Para a próxima sprint, o encaminhamento é registrar `Original Estimate`, `Remaining Work` e `Completed Work` em cada Task e atualizá-los diariamente.

**[PENDENTE DE VALIDAÇÃO — conferir as hipóteses acima no Azure (Sprints > Burndown e histórico dos work items) antes de afirmar a causa de cada indicador.]**

### Revisão da Sprint 2

**Entregas aceitas conforme o relatório do Azure e o código verificado:**

| Entrega | Situação |
|---|---|
| RF04 — integração de estudos web/API (PBI 10) | Concluída (5/5 Tasks); `responsibleId` UUID e limite de participantes confirmados no código |
| RF05 — critérios de inclusão/exclusão (PBI 11) | Concluída (7/7) |
| RF07 — estados dos estudos (PBI 13) | Concluída (5/5) |
| RF08 — candidatos (PBI 14) | Concluída (7/7) |
| RF09 — elegibilidade (PBI 15) | Concluída (7/7) |
| RF10 — consentimento simulado (PBI 16) | Concluída (7/7); web registra apenas o aceite padrão |
| RF06 — visitas previstas (PBI 12) | 6/7; integração web/API autenticada incorporada em 10/11 (PR #56), após o encerramento da sprint |
| RF11 — inclusão de participantes (PBI 17) | 6/7; teste de concorrência real pendente (Task #3640) |
| RF02 mobile (PBI 18) e RF17/RF18 (PBI 19) | Parciais; telas e login com dados simulados, sem integração à API |

**Impedimentos e dificuldades identificados nos registros:**

- Sete Tasks não foram concluídas no prazo e migraram para a Sprint 3 (detalhadas no resumo final abaixo).
- As Tasks de QA #3602, #3640 e #3705 estavam sob responsabilidade de Antonio e acabaram reatribuídas a Leonardo, o que concentrou a validação no fim do ciclo.
- No mobile, o contrato de login, o cliente HTTP, o armazenamento seguro do token e os testes de login real (#3694, #3695, #3697 e #3698) não foram concluídos.
- O registro de horas no Azure ficou incompleto (sem horas por Task), o que impede analisar o burndown.

**Ações de melhoria acordadas e aplicadas durante a sprint:** as já listadas em §7.1 ("Melhorias efetivamente aplicadas na Sprint 2": CI em todas as branches, `PBI-XX_Task #XXX` no modelo de PR, integração de estudos concluída e ampliação dos testes de recrutamento).

**Encaminhamentos para a Sprint 3:** acompanhar as sete Tasks migradas nos PBIs #3930 e #3835, executar o teste de concorrência real de RF11 e o E2E de RF06, preencher horas por Task e atualizar o Azure diariamente.

**[PENDENTE DE EVIDÊNCIA — data da Sprint Review, participantes e decisões efetivamente aprovadas não constam no material; preencher com os dados reais:]**

| Campo | Informação |
|---|---|
| Data da Sprint Review | [PREENCHER] |
| Participantes | [PREENCHER] |
| Entregas demonstradas e aceitas | [PREENCHER] |
| Decisões e ações definidas na retrospectiva | [PREENCHER] |

---


### 7.3 Contribuição web de Raiff e rastreabilidade das Tasks

Este resumo identifica as entregas sob responsabilidade de Raiff. **O estado técnico foi conferido no código desta branch;** os estados de Task da Sprint 2 seguem o recorte do relatório do Azure descrito em §7.2. Para a Sprint 1, a atribuição/titulação deve ser confrontada com o histórico final do Azure antes de publicar os IDs como evidência formal.

**Sprint 1 — usuários e autenticação (RF01–RF03):**

| Área | Contribuição de Raiff | Evidência verificável no repositório |
|---|---|---|
| Login web | Tela e integração da autenticação JWT | `web/src/features/auth/pages/LoginPage.tsx`; `web/src/features/auth/services/authApi.ts` |
| Usuários | Listagem e formulário de cadastro/edição, com integração à API | `web/src/features/users/pages/UsersPage.tsx`; `UserFormPage.tsx`; `services/usersApi.ts` |
| Sessão e autorização | Contexto de autenticação, rotas protegidas e tratamento visual de acesso negado | `web/src/features/auth/context/`; `components/ProtectedRoute.tsx`; `pages/ForbiddenPage.tsx`; `web/src/features/auth/access.ts` |

**Sprint 2 — recrutamento e estados dos estudos:**

| RF | Tasks de Raiff no Azure | Implementação web verificada |
|---|---|---|
| RF07 | #3606 | Ação de mudança de estado e feedback na web, com integração à API de estudos |
| RF08 | #3613 e #3614 | Listagem, formulário, cadastro e consulta de candidatos reais por estudo |
| RF09 | #3621 e #3622 | Formulário de critérios, envio das respostas para avaliação e consulta do histórico oficial |
| RF10 | #3629 e #3630 | Registro e consulta de consentimento simulado na web, com persistência do aceite padrão |
| RF11 | #3638 e #3639 | Diálogo/feedback e inclusão real de candidatos pela API, com leitura dos incluídos |

**Comportamento e limites que precisam constar na apresentação:** o cadastro de candidato e o estado de inclusão são conceitos diferentes; o backend mantém status cadastral `CADASTRADO` e expõe a inclusão pela API de participantes incluídos. A decisão final de elegibilidade, os limites de vagas e as regras de inclusão são validados no backend, não somente na interface. O backend de RF10 permite decisão/observação via corpo opcional, mas o formulário web da versão examinada registra apenas o aceite padrão. A autenticação mobile ainda é simulada e não deve aparecer como entrega integrada da Release 1.

**Participação na documentação:** Raiff organizou as evidências de RF01–RF03 e RF07–RF11 e seus links na seção 3; a equipe deve conferir as capturas no GitHub, validar a coerência das permissões/resultados exibidos e revisar as evidências antes da publicação. A associação de cada captura a uma versão entregue só estará confirmada quando a equipe definir a tag `release1`.

**Validação web complementar realizada por Raiff:** em 10/11/2026, compartilhou as saídas locais com **211 testes Vitest e 59 testes Node.js aprovados (270 no total)**, além de `npm run lint` e `npm run build` concluídos sem erros. Os resultados e suas limitações de rastreabilidade estão detalhados em §5. O envio das evidências para Antonio, a revisão visual definitiva da versão publicada e a realização/ensaio da demonstração dependem de confirmação externa; não são apresentados como atividades concluídas apenas pela existência deste README.




### 7.4 Contribuição de Leonardo e rastreabilidade das Tasks

**Merges de Pull Requests:** o histórico local de todas as branches registra **18 merges de PRs com autoria de Leonardo Istamilo (`leonardo-istamilo`)**, até 10/11/2026:

| Período | Quantidade | PRs integrados |
|---|---:|---|
| Sprint 1 — 13/10 a 26/10/2026 | 8 | [#3](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/3), [#4](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/4), [#5](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/5), [#6](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/6), [#7](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/7), [#8](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/8), [#10](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/10) e [#20](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/20) |
| Sprint 2 — 27/10 a 09/11/2026 | 7 | [#35](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/35), [#39](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/39), [#42](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/42), [#48](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/48), [#50](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/50), [#53](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/53) e [#55](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/55) |
 Após as sprints (documentação) — 10/11/2026 | 3 | [#56](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/56), [#57](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/57) e [#58](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/58) |
| **Total** | **18** | **15 durante as sprints e 3 após o encerramento** |

Contagem dos commits únicos retornados por `git log --all --merges --author="Leonardo Istamilo"`, considerando somente mensagens iniciadas por `Merge pull request #`. Os dois merges de sincronização de branches foram excluídos.

**Pull Requests abertos por Leonardo:** **15 PRs**, todos integrados, com **0 em aberto e 15 fechados**, conforme [captura do GitHub fornecida por Leonardo](imagens/PRs_Leonardo.png) com o filtro `is:pr author:leonardo-istamilo`. A listagem comprova a autoria das solicitações; os 18 merges acima contabilizam a atuação de Leonardo na integração de PRs.

| Indicador | Quantidade | Evidência |
|---|---:|---|
| PRs abertos por `leonardo-istamilo` | **15** | [#20](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/20), [#31](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/31), [#35](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/35), [#37](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/37), [#38](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/38), [#40](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/40), [#41](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/41), [#43](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/43), [#44](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/44), [#49](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/49), [#51](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/51), [#54](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/54), [#57](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/57), [#58](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/58), [#59](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/59) |
| PRs ainda em aberto na captura | 0 | Filtro `is:pr author:leonardo-istamilo` — contador Open |
| PRs fechados e integrados na captura | 15 | Contador Closed e indicação de merge nos 15 resultados |

**Sprint 1 — gerente/líder técnico**

| Área | Contribuição de Leonardo | Evidência verificável |
|---|---|---|
| Estrutura do projeto | Criou a estrutura inicial do monorepositório e o `.gitignore`, com diretórios para backend, web, mobile e documentação | [Commit `63c4dde`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/63c4dde) |
| Arquitetura e organização | Documentou arquitetura, organização por funcionalidade, responsabilidades das camadas e convenções; adicionou o diagrama de arquitetura | `docs/organizacao-e-padroes.md`; commits [ `80546a5`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/80546a5) e [`604fdd5`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/604fdd5) |
| Padrões de colaboração | Definiu a padronização de commits e criou o modelo de Pull Request | `docs/padronizacao_commit.md` e `.github/PULL_REQUEST_TEMPLATE.md`; commits [`d1f2f28`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/d1f2f28) e [`6f032fa`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/6f032fa) |
| Estrutura inicial do backend | Adicionou esqueletos do módulo de usuários e corrigiu declarações de pacotes Java | Commits [`55c7185`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/55c7185) e [`755c9e7`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/755c9e7); esses registros não representam o módulo funcional completo |
| Modelagem e fluxos | Documentou diagramas de sequência, casos de uso, fluxo de autenticação e proposta de navegação | `README.md`; commits [`bb61b5e`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/bb61b5e), [`d6e72c0`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/d6e72c0) e [`d55d7ea`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/d55d7ea) |
| Permissões | Registrou a matriz inicial de permissões dos perfis | `README.md`; commit [`b7930bd`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/b7930bd) |
| Integração da equipe | Efetuou merges de PRs de protótipos, login, usuários, layout e documentação | PRs [#3](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/3), [#4](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/4), [#5](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/5), [#6](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/6), [#7](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/7), [#8](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/8), [#10](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/10) e [#20](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/20) |
| Documentação | Adequou o README aos requisitos da disciplina e organizou os sumários dos documentos | Commits [`8ca7800`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/8ca7800) e [`665a44b`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/665a44b) |

Os merges comprovam sua atuação na integração. A realização de revisão formal ou aprovação precisa ser demonstrada pelos registros de review dos PRs.

**Sprint 2 — desenvolvimento backend**

| RF / área | Tasks relacionadas no Azure | Contribuição comprovada no Git | Evidência |
|---|---|---|---|
| RF05 — critérios | #3589 e #3593 | Transferiu a ordenação dos critérios para as consultas do repository e ajustou testes de listagem e filtro por tipo | `CriterionService`, `StudyCriterionRepository` e `CriterionServiceTest`; commit [`5170a4f`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/5170a4f) |
| RF06 — visitas previstas | #3598 e #3601 | Implementou DTOs, validações, services e controllers de visitas/atividades; adicionou migration de descrição e testes de API e serviço | `PlannedVisitController`, `VisitActivityController`, `PlannedVisitApiTest` e `PlannedVisitServiceTest`; commits [`7fd9be1`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/7fd9be1) e [`e590cd4`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/e590cd4) |
| RF07 — estados dos estudos | #3607 | Ampliou os testes das transições inválidas, incluindo tentativas após `ENCERRADO`, verificando que alterações inválidas não são persistidas | `StudyStatusServiceTest`; commit [`f177e2a`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/f177e2a) |
| RF08 — candidatos | #3611 e #3615 | Adicionou índice de candidatos por estudo e reforçou testes de cadastro, normalização, duplicidade e estudo inexistente | Migration `V5__index_candidates_by_study.sql` e `CandidateServiceTest`; commits [`269c05a`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/269c05a) e [`7d1c7d2`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/7d1c7d2) |
| RF09 — elegibilidade | #3619, #3620 e #3623 | Criou persistência de avaliações/respostas, implementou cálculo e endpoints de elegibilidade e acrescentou suporte ao resultado `PENDENTE`, com testes | `CandidateEvaluation`, `CandidateCriterionResponse`, `EligibilityEvaluationService`, controller, migrations V6–V8 e testes; commits [`b3d02a2`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/b3d02a2), [`63dedc5`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/63dedc5) e [`f13e1c0`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/f13e1c0) |
| RF10 — consentimento | #3628 e #3631 | Implementou e complementou registro/consulta de consentimento; adicionou validações e testes de duplicidade e status | `CandidateConsentController`, `CandidateConsentService` e testes; commits [`a27c503`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/a27c503), [`00d59de`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/00d59de) e [`6c912b6`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/6c912b6) |
| RF11 — inclusão | #3635, #3636 e #3637 | Criou entidade/migration de participante incluído; implementou inclusão transacional com bloqueio do estudo e validações de elegibilidade, consentimento, duplicidade e vagas; documentou respostas da API e adicionou testes | `IncludedParticipant`, `IncludedParticipantService`, controller, migration V10 e testes; commits [`b48ae7e`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/b48ae7e), [`a27c503`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/a27c503) e [`e0ddf9d`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/e0ddf9d) |
| Integração contínua | Sem Task confirmada nesta análise | Ajustou o workflow para executar em pushes de todas as branches | `.github/workflows/ci.yml`; commit [`5b6f1ee`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/5b6f1ee) |
| Documentação backend | Atividade compartilhada | Atualizou instruções, funcionalidades, contratos e testes do backend para a Release 1 | `backend/README.md`; commit [`bad8f28`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/bad8f28), além das atualizações junto às implementações |

**Complementação da documentação após o encerramento das sprints**

**Responsabilidades transferidas para Leonardo na Sprint 3:** #3602, #3640 e #3705, originalmente de Antonio (QA), foram agrupadas no PBI #3930. Essas atividades não compõem as atribuições originais de Leonardo na Sprint 2, que ele informa ter concluído integralmente. A transferência e os estados atuais estão detalhados em §7.2.

| Área | Contribuição | Evidência |
|---|---|---|
| Registro da Release 1 | Atualizou o README principal e o relatório da release, adicionou burndowns e imagens do planejamento/Tasks da Sprint 1 | Commits [`0a2b2b7`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/0a2b2b7), [`3274028`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/3274028), [`29d665a`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/29d665a) e [`be69967`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/be69967), de 10/11/2026 |
| Integração RF06 web/API | Efetuou o merge da implementação web de João | [PR #56](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/56), merge [`dd659cd`](https://github.com/leonardo-istamilo/ClinicalStudyPB/commit/dd659cd), em 10/11/2026 |

### 7.5 Contribuição web de João Gabriel e rastreabilidade das Tasks

Este resumo identifica as entregas sob responsabilidade de João Gabriel. **<O estado técnico deve ser conferido no código desta branch;>** os estados de Task seguem o recorte do relatório do Azure descrito em §7.2. A atribuição e a titulação das Tasks devem ser confrontadas com o histórico final do Azure antes de publicar os IDs como evidência formal.

**Sprint 1 — estudos e estrutura da web (RF04):**

| Área | Contribuição de João Gabriel | Evidência verificável no repositório |
|---|---|---|
| Rotas e layout base | Layout compartilhado com menu lateral e cabeçalho e estrutura de rotas (Task #3265) | `web/src/app/Routes.tsx`; `web/src/shared/components/AppLayout.tsx` |
| Listagem de estudos | Listagem com busca, filtro por estado e resumo (Task #3307) | `web/src/features/studies/pages/StudiesPage.tsx`; `components/StudyBadges.tsx`; `studyStatus.ts` |
| Formulário de estudos | Cadastro e edição com validação e aviso de sucesso (Task #3308) | `web/src/features/studies/pages/StudyFormPage.tsx`; `components/StudyForm.tsx`; `validation/StudyValidation.ts` |
| Integração com o backend | Serviço de API, estados de carregamento e erro, paginação e seleção do responsável, substituindo os dados fictícios (Task #3309) | `web/src/features/studies/services/studiesApi.ts`; `context/StudiesProvider.tsx` |
| Protótipo navegável | Protótipo de dashboard e estudos (Task #3314) | [Dashboard e estudos](../../docs/prototipos/web-dashboard/README.md) |

**Sprint 2 — revisão da integração de estudos, critérios e visitas (RF04–RF06):**

| RF | Tasks de João Gabriel no Azure | Implementação web verificada |
|---|---|---|
| RF04 (revisão e integração) | #3562, #3569, #3573 e #3578 | Revisão da branch de integração de estudos, execução de cadastro, listagem e edição com a API real, verificação do contrato (UUID, `responsibleId` e autorizações) e regressão ponta a ponta. |
| RF05 | #3591 e #3592 | Listagem de critérios agrupada por inclusão e exclusão, formulário de cadastro e edição com permissão por perfil, e integração com a API (leitura para PESQUISADOR e COORDENADOR, escrita só para PESQUISADOR) |
| RF06 | #3599 e #3600 | Telas de visitas previstas e atividades, com formulários de visita (dia previsto, ordem e tolerâncias) e de atividade, e integração com a API, com leitura e escrita nas mesmas permissões do RF05 |

**Apoio transversal:** permissões de estudos, critérios e visitas em `web/src/features/auth/access.ts` (`studiesWrite`, `criteriaRead`, `criteriaWrite`, `visitsRead` e `visitsWrite`); montagem dos providers de estudos, critérios e visitas em `web/src/app/Routes.tsx`; movimentação do `FeedbackMessage` para `web/src/shared/components/`, reaproveitado pelas telas de estudos, critérios e visitas; testes de validação em Vitest para critérios e visitas (`criterionValidation.test.ts`, `visitValidation.test.ts` e `activityValidation.test.ts`, em `web/src/features/studies/`).

**Comportamento e limites que precisam constar na apresentação:** o estudo é criado em `PLANEJAMENTO` e a edição não altera o estado, que é gerenciado pela transição do RF07. O backend exige que o responsável seja um PESQUISADOR ativo; o ADMIN escolhe entre os pesquisadores ativos e o PESQUISADOR é o responsável pelos estudos que cria. O ADMIN não lê nem escreve critérios e visitas, e o COORDENADOR só consulta. A API não oferece exclusão nem busca individual de critérios, visitas e atividades, por isso a edição localiza o registro na lista do estudo. As visitas previstas formam o cronograma do protocolo e não são agendamentos de participantes. As regras definitivas (ordem única por estudo e por visita, responsável válido, permissões) são validadas no backend, não somente na interface, e o backend não restringe a edição de critérios e visitas pelo estado do estudo nem pelo responsável. Os limites numéricos de ordem, dia e tolerância são regras de interface. A autenticação mobile continua demonstrativa e não deve aparecer como entrega integrada da Release 1.


### 7.6 Contribuição mobile de Joaquim e rastreabilidade das Tasks

Esta seção apresenta as entregas realizadas por Joaquim Laureano no desenvolvimento do módulo mobile do ClinicalStudyPB, utilizando React Native, Expo, Expo Router e TypeScript.

As implementações contemplam a estrutura inicial do aplicativo, navegação, telas demonstrativas do participante, validações de login, testes automatizados e documentação. A integração com a API real permanece pendente.

**Sprint 1 — Estrutura inicial e protótipo mobile:**

| Área | Contribuição | Evidência no repositório |
|---|---|---|
| Estrutura mobile | Configuração inicial do projeto React Native com Expo e TypeScript | `mobile/package.json` |
| Navegação | Configuração das rotas e estrutura inicial de navegação com Expo Router | `mobile/src/app/` |
| Protótipo | Desenvolvimento da interface inicial do Portal do Participante | `mobile/src/app/index.tsx` |
| Testes | Configuração inicial dos testes mobile utilizando Jest | `mobile/__tests__/` |
| Documentação | Documentação inicial de instalação e execução do aplicativo | `mobile/README.md` |

**Sprint 2 — Login e telas do participante:**

| Task Azure | Implementação realizada | Situação |
|---|---|---|
| #3696 | Login com validação de e-mail e senha, tratamento de erros, carregamento e autenticação simulada | Concluída |
| #3701 | Alinhamento visual das telas e documentação dos campos para futura integração | Concluída; contrato sujeito à validação da equipe |
| #3702 | Tela Meus Estudos com componentes reutilizáveis e estados de carregamento, vazio e erro | Concluída com mocks |
| #3703 | Tela Minhas Visitas com próximas visitas, histórico e tratamento de estados | Concluída com mocks |
| #3704 | Testes automatizados dos componentes e estados das telas do participante | Concluída |

**Arquivos principais desenvolvidos:**

- `mobile/src/app/index.tsx` — tela de login.
- `mobile/src/services/mockAuth.ts` — autenticação simulada.
- `mobile/src/app/(participant)/studies.tsx` — tela Meus Estudos.
- `mobile/src/app/(participant)/visits.tsx` — tela Minhas Visitas.
- `mobile/src/components/` — componentes reutilizáveis de estudos, visitas e estados.
- `mobile/src/mocks/` — dados simulados para desenvolvimento.
- `mobile/src/theme.ts` — padronização visual.
- `mobile/__tests__/` — testes automatizados.

**Testes e validações:**

Foi executado `npm run test:ci`, com os seguintes resultados:

| Indicador | Resultado |
|---|---|
| Suítes de testes | 4 aprovadas |
| Testes automatizados | 21 aprovados |
| Cobertura de linhas | 90% |
| Testes manuais do login | 6 cenários aprovados no Expo Web |

Os testes manuais verificaram campos obrigatórios, formato de e-mail, credenciais incorretas, falha de rede simulada e navegação após login demonstrativo válido.

Durante os testes automatizados, foram observados avisos relacionados a chamadas sobrepostas de `act()`, embora a execução final tenha aprovado todos os testes. A correção desses avisos permanece como melhoria técnica.

**Integração e colaboração:**

As funcionalidades foram desenvolvidas em branches específicas e submetidas à revisão da equipe por meio de Pull Requests.

A PR #52 integrou contribuições da branch `feature-mobile`. Posteriormente, o README do módulo foi atualizado com as funcionalidades implementadas, instruções de execução, resultados dos testes e limitações atuais.

**Pendências transferidas para a Sprint 3:**

| Task Azure | Atividade pendente |
|---|---|
| #3694 | Definir contrato de login mobile e configurar URL da API |
| #3695 | Criar cliente HTTP e serviço de autenticação integrado ao backend |
| #3697 | Implementar armazenamento seguro de token, proteção de rotas e logout |
| #3698 | Atualizar testes para autenticação real |

Essas atividades foram transferidas para o PBI #3835, mantendo Joaquim como responsável.

**Limitações da entrega:**

O módulo mobile da Release 1 possui telas navegáveis e comportamentos demonstrativos, mas ainda não realiza autenticação real nem consulta estudos e visitas por meio da API.

Portanto, RF02 mobile e RF17/RF18 não devem ser apresentados como requisitos integralmente integrados ao backend nesta release.

### 7.7 Revisão das sprints — fatos e decisões ainda a validar

O documento acadêmico solicita, por sprint, entregas, impedimentos e ações de melhoria. **Não foi fornecida ata formal que comprove as decisões a seguir**; por isso, separar fatos técnicos verificados de propostas para discussão, sem fabricar uma retrospectiva.

| Sprint | Fato ou pendência documentada | Encaminhamento proposto — sujeito à validação da equipe |
|---|---|---|
| 1 | O fechamento reconstruído em §7.1 identifica entregas integradas até 26/10 e a integração web/API de estudos incorporada em 28/10, na Sprint 2. | Conciliar os estados das Tasks no Azure com essas datas e complementar o aceite formal da Sprint Review. |
| 1 | O burndown apresenta queda concentrada no encerramento e indicadores aparentemente inconsistentes. | Revisar datas e registro do *Remaining Work*; documentar a leitura correta com o responsável pelo Azure. |
| 2 | RF05–RF11 estão implementados na API/web em diferentes graus de validação, e RF06 teve integração web/API identificada no PR #56. | Demonstrar o fluxo completo com dados fictícios, capturar sucesso/erro e registrar os PRs aprovados. |
| 2 | Sete Tasks ficaram pendentes e foram migradas para a Sprint 3: QA #3602, #3640 e #3705 (Antonio → Leonardo, PBI #3930) e mobile #3694, #3695, #3697 e #3698 (Joaquim, PBI #3835). As demais foram concluídas, conforme informação de Leonardo. | Acompanhar as sete Tasks nos PBIs de destino; manter explícitos os limites de validação e integração da Release 1. |
| 2 | As 22 capturas de RF01–RF11 estão presentes e referenciadas nesta branch; a tag e a GitHub Release ainda não estão confirmadas. | Revisar as evidências, aprovar o commit de entrega e publicar a release somente após aceite da equipe. |

**Para fechar esta seção:** registrar a data real da Sprint Review, responsáveis presentes, entregas aceitas, impedimentos relatados e decisões efetivamente aprovadas. Se uma informação não estiver disponível, manter “não confirmado”, em vez de preencher como se tivesse ocorrido.

### 7.8 Contribuição de Alissom e rastreabilidade das Tasks

Alissom atuou no **backend na Sprint 1** e como **gerente/líder técnico na Sprint 2**. Este resumo identifica suas entregas e as Tasks sob sua responsabilidade. Os estados de Task seguem o relatório do Azure descrito em §7.2 e o planejamento descrito em §7.1; `Done` registra o trabalho no Azure, mas não substitui os resultados de teste da seção 5. A coluna de evidência no Git deve receber os links reais de PRs e commits antes da publicação.

**Sprint 1 — base backend, autenticação, persistência e estudos (32h planejadas):**

| PBI / RF | Tarefa planejada (§7.1) | Estimativa | Evidência no Git |
|---|---|---:|---|
| PBI 01 — arquitetura | Configurar PostgreSQL e Docker Compose | 2h | [PENDENTE: PR/commit] |
| PBI 02 — estrutura | Criar projeto Spring Boot | 2h | [PENDENTE: PR/commit] |
| PBI 02 — estrutura | Configurar JPA/PostgreSQL | 2h | [PENDENTE: PR/commit] |
| PBI 02 — estrutura | Configurar Swagger/OpenAPI | 1h | [PENDENTE: PR/commit] |
| PBI 03 — RF01 | Modelar User e Role | 2h | [PENDENTE: PR/commit] |
| PBI 03 — RF01 | Criar migration | 1h | [PENDENTE: PR/commit] |
| PBI 03 — RF01 | Criar UserRepository | 1h | [PENDENTE: PR/commit] |
| PBI 03 — RF01 | Criar UserService | 2h | [PENDENTE: PR/commit] |
| PBI 03 — RF01 | Criar endpoints de usuários | 3h | [PENDENTE: PR/commit] |
| PBI 04 — RF02 | Criar serviço de autenticação | 3h | [PENDENTE: PR/commit] |
| PBI 04 — RF02 | Criar endpoint de login | 1,5h | [PENDENTE: PR/commit] |
| PBI 04 — RF02 | Configurar hash de senha | 1h | [PENDENTE: PR/commit] |
| PBI 05 — RF03 | Implementar autorização por perfil | 2,5h | [PENDENTE: PR/commit] |
| PBI 06 — RF04 | Modelar entidade Study | 2h | [PENDENTE: PR/commit] |
| PBI 06 — RF04 | Criar migration e repository | 1,5h | [PENDENTE: PR/commit] |
| PBI 06 — RF04 | Criar StudyService | 2h | [PENDENTE: PR/commit] |
| PBI 06 — RF04 | Criar endpoints REST | 2,5h | [PENDENTE: PR/commit] |
| **Total** | | **32h** | |

O total confere com a estimativa por pessoa do planejamento da Sprint 1 (Alissom 32h). A base backend de usuários, autenticação e estudos foi incorporada pelo PR #18 (`5643e89`, 26/10), conforme §7.1; o histórico não permite, por si só, separar a autoria de cada Task dentro desse PR.

**Sprint 2 — líder técnico e regras de negócio do recrutamento (13 Tasks, todas `Done`):**

| RF / PBI | Task Azure | Entrega registrada | Critério de pronto da Task | Evidência no Git |
|---|---:|---|---|---|
| RF04 / PBI 10 | #3582 | Revisão do PR de integração de estudos, sem perder telas, `StudyValidation` e testes web | Merge na `main` sem perda de trabalho e CI verde | [PENDENTE: PR/commit] |
| RF05 / PBI 11 | #3588 | Modelo dos critérios: tipo (`INCLUSAO`/`EXCLUSAO`), texto, ordem, vínculo N:1 com `Study` e permissões (Pesquisador C/L/A, Coordenador L) | Modelo e permissões aprovados antes de codar | [PENDENTE: PR/commit] |
| RF05 / PBI 11 | #3590 | DTOs, validações, service e endpoints REST em `/api/studies/{studyId}/criteria` com `@PreAuthorize` e Swagger | Criar, listar e alterar funcionando, com erros 400/403/404 corretos | [PENDENTE: PR/commit] |
| RF06 / PBI 12 | #3596 | Modelo de visita prevista (nome, ordem ou dia relativo, janela) e de atividades, ligado a `Study`; cronograma do protocolo, não agendamento (RF12) | Modelo aprovado e fora de conflito com RF12 | [PENDENTE: PR/commit] |
| RF06 / PBI 12 | #3597 | Entidades, migrations Flyway e repositories de visita prevista e atividade, com chaves estrangeiras | Backend sobe com `ddl-auto=validate` | [PENDENTE: PR/commit] |
| RF07 / PBI 13 | #3604 | Matriz de transições entre `PLANEJAMENTO`, `RECRUTAMENTO`, `EXECUCAO` e `ENCERRADO`, com perfis autorizados | Matriz documentada e aprovada | [PENDENTE: PR/commit] |
| RF07 / PBI 13 | #3605 | Endpoint de mudança de estado e método no `StudyService` com o enum `StudyStatus`; transição inválida gera erro de negócio/conflito | Transições válidas funcionam; inválidas retornam erro claro | [PENDENTE: PR/commit] |
| RF08 / PBI 14 | #3610 | Modelo `Candidate`: identificador e nome fictícios, vínculo N:1 com `Study`, status inicial, permissões (Coordenador C/L/A, Pesquisador L) e unicidade por estudo | Modelo aprovado antes da implementação | [PENDENTE: PR/commit] |
| RF08 / PBI 14 | #3612 | DTOs, validações, service e endpoints em `/api/studies/{studyId}/candidates`; estudo inexistente retorna 404 e duplicidade retorna conflito | Cadastro e consulta funcionando no Swagger, com erros corretos | [PENDENTE: PR/commit] |
| RF09 / PBI 15 | #3618 | Semântica da avaliação: cada critério recebe `SATISFEITO`, `NAO_SATISFEITO` ou `PENDENTE`; resultado `ELEGIVEL`, `INELEGIVEL` ou `PENDENTE` | Regra escrita no PBI e aprovada pelo time | [PENDENTE: PR/commit] |
| RF10 / PBI 16 | #3626 | Registro mínimo do consentimento simulado: candidato, decisão, data e hora, usuário que registrou e observação fictícia; permissões definidas | Registro mínimo aprovado | [PENDENTE: PR/commit] |
| RF10 / PBI 16 | #3627 | Entidade e migration de consentimento, com chave estrangeira para o candidato e unicidade por candidato | Backend sobe com `ddl-auto=validate` | [PENDENTE: PR/commit] |
| RF11 / PBI 17 | #3634 | Regra de vaga e duplicidade (incluídos versus `participantLimit`; unicidade `study_id` + `candidate_id`) e estratégia contra concorrência | Estratégia aprovada e registrada no PBI | [PENDENTE: PR/commit] |

**Consistência com o código verificado.** As decisões de modelagem e de regras acima aparecem implementadas no estado examinado do repositório: avanço sequencial entre os estados do estudo com validação de transições (RF07), resultado `PENDENTE` além de `ELEGIVEL` e `INELEGIVEL` (RF09), aceite único por candidato (RF10) e inclusão transacional com bloqueio pessimista do estudo (`StudyRepository.findByIdForUpdate`, RF11). Essa consistência indica que as definições foram seguidas na implementação; não comprova, por si só, a autoria dos commits, que depende dos links da coluna de evidência.

**Papel de líder técnico na Sprint 2:** além das Tasks acima, Alissom coordenou a definição dos modelos e regras que serviram de base para a implementação de Leonardo (backend), Raiff e João Gabriel (web) e para a validação de Antonio (QA): matrizes de transição e permissões, semântica de elegibilidade, registro mínimo de consentimento e estratégia de concorrência. As Tasks de definição (#3588, #3596, #3604, #3610, #3618, #3626 e #3634) têm como critério de pronto a aprovação do modelo antes da implementação.

**Pendências ligadas ao Alissom:**

- Preencher a coluna "Evidência no Git" das duas tabelas com links de PRs e commits.
- Consolidar com a equipe a data, os participantes e as decisões da Sprint Review da Sprint 2 (tabela do Bloco 1).
- Validar com o responsável pelo Azure as hipóteses sobre os indicadores do burndown (Bloco 1).
- Coordenar com a equipe a escolha do commit de entrega, a criação da tag `release1` e a publicação da GitHub Release (Bloco 4).

### 7.9 Contribuição de Antonio (QA/DevOps) e rastreabilidade das Tasks

Antonio Lins atuou como **QA/DevOps** nas Sprints 1 e 2. Este resumo identifica as Tasks sob sua responsabilidade, a infraestrutura de qualidade que ele configurou (testes, JaCoCo, lint e GitHub Actions) e os limites do que já foi comprovado. Os estados de Task seguem o planejamento (§7.1) e o relatório do Azure (§7.2); `Done` registra trabalho no Azure, mas não substitui os resultados de execução da seção 5. A coluna de evidência no Git deve receber os links reais de PRs e commits antes da publicação.

**Sprint 1 — testes, CI e documentação inicial (18 Tasks; 25h planejadas; todas concluídas conforme as capturas da Sprint 1):**

| PBI / RF | Tarefa planejada (§7.1) | Estimativa | Evidência no repositório |
|---|---|---:|---|
| PBI 01 — arquitetura | Criar estrutura inicial do README | 1h | `README.md` (raiz) |
| PBI 02 — estrutura | Validar execução dos projetos | 1h | [PENDENTE: PR/commit] |
| PBI 03 — RF01 | Criar testes backend | 2h | `UserServiceTest`, `UserApiTest` |
| PBI 03 — RF01 | Criar testes web | 1,5h | `UsersProvider.test.tsx`, `userValidation.test.mjs`, `userApiContract.test.mjs` |
| PBI 04 — RF02 | Testar autenticação backend | 1,5h | `AuthServiceTest`, `AuthApiTest`, `JwtServiceTest` |
| PBI 04 — RF02 | Testar login web | 1,5h | `LoginPage.test.tsx` |
| PBI 05 — RF03 | Criar testes de autorização | 2h | `routePermissions.test.mjs`, `RestSecurityErrorHandlerTest` |
| PBI 06 — RF04 | Criar testes backend | 2h | `StudyServiceTest`, `StudyApiTest` |
| PBI 06 — RF04 | Criar testes web | 1,5h | `studyValidation.test.mjs` |
| PBI 08 — qualidade | Configurar testes backend | 1h | `backend/pom.xml` (Surefire/JUnit via Spring Boot Test) |
| PBI 08 — qualidade | Configurar JaCoCo | 1h | `backend/pom.xml` (JaCoCo 0.8.12, gate de 80% das linhas) |
| PBI 08 — qualidade | Configurar testes web | 1h | `web/package.json` (`npm test`: Vitest + `node --test`) |
| PBI 08 — qualidade | Configurar GitHub Actions | 2h | `.github/workflows/ci.yml` |
| PBI 08 — qualidade | Configurar lint | 1h | `web/package.json` (`npm run lint`, ESLint) |
| PBI 08 — qualidade | Criar smoke test inicial | 1,5h | `LoginPage.test.tsx` — teste "renderiza o formulário de login (smoke test)" |
| PBI 09 — documentação | Documentar escopo, equipe e stack | 1,5h | `README.md` (raiz) |
| PBI 09 — documentação | Criar `releases/release1/README.md` | 1h | Este documento |
| PBI 09 — documentação | Registrar planejamento da Sprint 1 | 1h | §7.1 deste documento |
| **Total** | | **25h** | |

O total confere com a estimativa por pessoa do planejamento da Sprint 1 (Antonio 25h). Os arquivos de teste citados são os existentes no repositório relacionados a cada Task; o mapeamento é por tema, e a autoria de cada arquivo depende dos links de commit/PR, pois vários testes são compartilhados com a equipe. Os commits `7df1fd5`, `fd1dc65`, `12e10df` e `6afc802` (§7.1) registram a adição de testes backend/web e de CI; **[CONFIRMAR: quais deles são de Antonio]**.

**Sprint 2 — validações de QA (6 Tasks `Done` no recorte do Azure):**

| RF / PBI | Task Azure | Validação registrada | Estado no relatório |
|---|---:|---|---|
| RF05 / PBI 11 | #3594 | Validar endpoints e componentes de critérios | Done |
| RF07 / PBI 13 | #3608 | Verificar testes de API e bloqueio por perfil | Done |
| RF08 / PBI 14 | #3616 | Validar API, componentes e regras de acesso | Done |
| RF09 / PBI 15 | #3624 | Validar integração e componentes de elegibilidade | Done |
| RF10 / PBI 16 | #3632 | Validar fluxo de consentimento e erros | Done |
| RF02 mobile / PBI 18 | #3699 | Validar login/logout mobile contra API real e registrar evidências | Done (ver esclarecimento abaixo) |

**Pendências de QA transferidas para a Sprint 3 (3 Tasks):**

| RF / PBI | Task Azure | Tarefa | Sprint 2 | Sprint 3 e estado exibido |
|---|---:|---|---|---|
| RF11 / PBI 17 | #3640 | Criar teste de integração de limite e concorrência | Antonio (QA) | Leonardo Ferreira — PBI #3930; Task `Doing`, PBI `To Do` |
| RF06 / PBI 12 | #3602 | Verificar testes de API e componentes de visitas previstas | Antonio (QA) | Leonardo Ferreira — PBI #3930; Task `Doing`, PBI `To Do` |
| RF17/RF18 / PBI 19 | #3705 | Validar telas Meus Estudos e Minhas Visitas no emulador ou dispositivo | Antonio (QA) | Leonardo Ferreira — PBI #3930; Task `Doing`, PBI `To Do` |

A responsabilidade original de Antonio nessas Tasks foi esclarecida por Leonardo; elas não compõem as atribuições originais dele na Sprint 2. A transferência organiza o trabalho restante e **não comprova** a execução desses testes: o teste de concorrência real de RF11 (#3640), o E2E de RF06 (#3602) e a validação das telas mobile (#3705, que usam dados simulados) seguem pendentes. Considerando as 63 Tasks da Sprint 2, o fechamento informado é de 56 concluídas e 7 migradas (§7.2).

**Infraestrutura de qualidade configurada:**

| Item | Configuração verificada no repositório | Limite |
|---|---|---|
| Testes backend | `mvn -B verify` no job `backend` do CI; suíte de 250 testes sem falhas na execução de 11/11/2026 (§5) | Testes de API usam Spring MVC Test com dependências simuladas; não equivalem a E2E contra PostgreSQL |
| Testes web | `npm test` executa Vitest e `node --test`; 270 testes aprovados no merge `dd659cd` (§5) | Sem suíte E2E web |
| JaCoCo | JaCoCo 0.8.12 no `pom.xml`; relatório em `target/site/jacoco`; **gate de 80% das linhas** (contador `LINE`, elemento `BUNDLE`) executado em `verify`; apenas a classe de entrada `ClinicalStudyPbApplication` é excluída | O gate é agregado do bundle, não mede isoladamente o código de negócio de RF01–RF11 |
| Lint web | `npm run lint` (ESLint) no job `web` do CI | O lint mobile (`expo lint`) falhou ao configurar o ESLint (§5, §6) |
| GitHub Actions | `.github/workflows/ci.yml`: jobs `web` (instalação, lint, testes e build) e `backend` (`mvn -B verify`); disparo em `pull_request` e em `push` para todas as branches; cancelamento de execuções antigas da mesma branch; publicação do relatório JaCoCo como artefato `jacoco-report` | Não há job mobile; comentários antigos sobre a ausência do `pom.xml` precisam ser removidos; execução remota associada a uma tag não confirmada |

O ajuste do gatilho de `push` para todas as branches foi feito por Leonardo (`5b6f1ee`, §7.1); a configuração inicial do workflow é Task de Antonio (PBI 08).

**Cobertura dos serviços de negócio do backend (meta de 80% das linhas):** o recorte exclui controllers, DTOs, entidades, repositories, segurança e configurações. Os números abaixo vêm do relatório conduzido junto com Leonardo (§5):

| Recorte | Linhas cobertas / total | Percentual | Execução |
|---|---:|---:|---|
| Oito serviços relacionados às contribuições de Leonardo | 230/291 | 79,04% | 10/11/2026, 241 testes (abaixo da meta) |
| Os mesmos oito serviços, após a correção de `VisitActivityService` | 269/291 | 92,44% | 11/11/2026, 250 testes |
| Dez serviços (`auth`, `user`, `study`, `criteria`, `candidate`, `visit`) | 315/337 | 93,47% | 11/11/2026, 250 testes |
| Backend agregado (gate do POM) | 630/652 | 96,63% | 11/11/2026, 250 testes |

Evidências: [relatório de 10/11](evidencias/testes-leonardo/README.md) e [relatório complementar de 11/11](evidencias/testes-leonardo-20261111/README.md), com log do Maven, Surefire e JaCoCo. O percentual do recorte de serviços supera 80%, mas não substitui um acordo de escopo para toda a lógica de negócio. A execução de 11/11 foi feita sobre o commit `9aa91f5` mais um teste local ainda sem commit, preservado em snapshot com hashes; ela ocorreu após as sprints e não conclui as Tasks de QA transferidas.

**Esclarecimento sobre a Task #3699:** o registro `Done` no Azure indica que a Task foi fechada, mas não comprova, sozinho, login mobile integrado à API. No código verificado, o app mobile usa autenticação simulada (`mobile/src/services/mockAuth.ts`), e as Tasks de integração (#3694, #3695, #3697 e #3698) foram transferidas para a Sprint 3 sob o PBI #3835. O que está comprovado no repositório é a execução dos testes mobile (`npm run test:ci`: 4 suítes e 21 testes aprovados, 90% das linhas) e os seis cenários manuais de login no Expo Web registrados em §7.6, ambos sobre dados simulados. **[PREENCHER por Antonio: o que foi de fato validado na #3699, em qual ambiente e com qual evidência (captura, log ou link). Se a validação foi feita contra o fluxo simulado, registrar assim; não apresentar como login mobile integrado.]**

**Relatórios e evidências de QA/DevOps:**

| Item | Registro | Evidência |
|---|---|---|
| Relatórios de testes e cobertura | Backend: relatórios por classe, log do Maven, Surefire e JaCoCo em HTML/XML. Web: 270 testes, lint e build executados por Raiff (§5). Mobile: 21 testes e 90% das linhas (§5) | [relatório de 10/11](evidencias/testes-leonardo/README.md); [relatório de 11/11](evidencias/testes-leonardo-20261111/README.md); [log do Maven](evidencias/testes-leonardo-20261111/maven-verify.log) |
| Data, ambiente, comandos e commit | 11/11/2026, 15:56 (UTC−03); Windows, Java 21; `mvn.cmd -B -ntp -f backend/pom.xml "-DforkCount=1" clean verify`; 250 testes, 0 falhas; commit `9aa91f5` mais um teste local preservado em snapshot com hashes SHA-256 | [execução](evidencias/testes-leonardo-20261111/execucao.md) |
| Cobertura de 80% das linhas de negócio do backend | Recorte de serviços (exclui controllers, DTOs, entidades, repositories, segurança e configurações): 315/337 linhas (93,47%) nos dez serviços. Isoladamente, `PlannedVisitService` tem 73,81%, abaixo de 80%; `EligibilityEvaluationService` tem 81,03%. O agregado do POM (96,63%) não substitui esse recorte | Tabela de cobertura acima |
| GitHub Actions e artefatos | Workflow `.github/workflows/ci.yml` com jobs `web` e `backend`; o artefato `jacoco-report` é publicado a cada execução do backend. Execução vinculada ao commit entregue: **[PREENCHER: URL da execução e hash do commit]** | [ci.yml](../../.github/workflows/ci.yml) |
| Task #3699 | Esclarecimento acima | **[PREENCHER: evidência da validação]** |
| Links de contribuições de QA/DevOps | Commits e PRs de testes, JaCoCo, CI, lint e documentação: **[PREENCHER: links]** | Coluna "Evidência no Git" da tabela da Sprint 1 |

Os comentários antigos do `ci.yml` sobre a ausência do `pom.xml` não afetam a execução: o job de backend roda normalmente porque o `pom.xml` existe. As Tasks #3602, #3640 e #3705 seguem com Leonardo no PBI #3930 (tabela acima), e os testes devem ser repetidos no commit da tag `release1` quando ela for criada.

---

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
#### Roteiro de fechamento da tag e da GitHub Release (coordenação: Alissom)

1. **Escolher o commit.** A equipe define, em conjunto, qual commit representa a Release 1. Ele deve conter, no mínimo, os fluxos RF01–RF11 integrados e este README. O commit `dd659cd` (merge do PR #56, integração web/API de RF06) é o ponto a partir do qual a implementação de RF06 está na `main`; se a equipe escolher um commit posterior, registrar o motivo.
2. **Conferir a CI.** Verificar no GitHub Actions que a execução do commit escolhido passou (lint, testes e build web; `mvn verify` no backend). Registrar o link da execução.
3. **Criar e publicar a tag anotada:**

   ```bash
   git tag -a release1 <COMMIT_APROVADO> -m "Release 1 — Estrutura e recrutamento"
   git push origin release1
   ```

4. **Criar a GitHub Release** associada à tag, com resumo, resultados dos testes (seção 5) e link para este README (pela interface do GitHub em Releases > Draft a new release, ou `gh release create release1 --title "Release 1 — Estrutura e recrutamento" --notes-file <arquivo>`).
5. **Atualizar o cabeçalho deste README** com os valores reais:

   | Campo | Valor a registrar |
   |---|---|
   | Tag `release1` | [PREENCHER: confirmada em `<data>`] |
   | Commit da release | [PREENCHER: hash completo] |
   | GitHub Release | [PREENCHER: URL] |
   | Data efetiva da entrega | [PREENCHER] |
   | Execução da CI | [PREENCHER: URL do GitHub Actions] |

6. **Repetir ou conferir os testes no commit da tag**, para que os números da seção 5 passem a estar vinculados à versão entregue, e remover as ressalvas que dependem da ausência de tag.

---
### Roteiro de apresentação

1. Iniciar PostgreSQL, backend e web conforme o [README principal](../../README.md); usar somente contas e dados fictícios.
2. Demonstrar login web e uma tentativa inválida; mostrar permissões por perfil.
3. Demonstrar cadastro/consulta de estudo, critérios, mudança de estado, candidato, avaliação, consentimento simulado e inclusão.
4. Demonstrar RF06 em uma sessão autenticada, criando/atualizando visita e atividade e verificando persistência após recarregar; diferenciar esse fluxo da sessão demonstrativa, que usa dados locais.
5. Abrir o mobile e identificar explicitamente os dados/autenticação como simulados; RF17/RF18 não são integração funcional.
6. Exibir resultados de testes e relatórios locais; explicar que não estão associados à tag até sua criação.

### Roteiro detalhado da demonstração web — Raiff (RF01–RF03 e RF07–RF11)

**Finalidade:** preparar uma demonstração dos fluxos web de autenticação, usuários, permissões e recrutamento, utilizando perfis reais do ambiente de desenvolvimento e dados fictícios. Este roteiro documenta a preparação; não representa, por si só, comprovação de ensaio ou apresentação já realizada.

| Ordem | Requisito | Ação a apresentar na aplicação web | Perfil |
|---:|---|---|---|
| 1 | RF02 | Tentar login com credenciais incorretas, observar a mensagem e autenticar-se corretamente | ADMIN |
| 2 | RF01 | Consultar usuários e mostrar cadastro, edição e validação de formulário | ADMIN |
| 3 | RF03 | Comparar menus/rotas permitidos e restritos após trocar o perfil | ADMIN / PESQUISADOR |
| 4 | RF07 | Exibir uma transição permitida de estado de estudo e explicar os bloqueios a transições inválidas | PESQUISADOR |
| 5 | RF08 | Consultar candidatos de um estudo, demonstrar cadastro fictício e rejeição de código duplicado no mesmo estudo | COORDENADOR |
| 6 | RF09 | Abrir critérios e histórico; apresentar resultado oficial `ELEGIVEL` e exemplo `INELEGIVEL`/`PENDENTE`, se previamente registrado | COORDENADOR |
| 7 | RF10 | Mostrar o aceite fictício com registro e data recuperados pela API; explicar a confirmação obrigatória | COORDENADOR |
| 8 | RF11 | Mostrar bloqueio de inclusão quando faltar requisito e, se houver vaga, incluir um candidato elegível com consentimento aceito | COORDENADOR |

**Preparação sugerida no ambiente de testes (verificar antes da apresentação):**

- Separar um estudo **em `RECRUTAMENTO`**, com critérios de inclusão e exclusão cadastrados e pelo menos uma vaga disponível.
- Utilizar um candidato fictício cuja última avaliação seja `ELEGIVEL` e cujo consentimento tenha sido aceito, **sem inclusão prévia**, caso a inclusão seja executada ao vivo.
- Utilizar outro candidato fictício com resultado `INELEGIVEL` para evidenciar a restrição de inclusão, sem modificar dados que a equipe deseje preservar.
- Manter um candidato já incluído, se disponível, para mostrar a consulta e a persistência do registro após recarregar a página.
- Confirmar previamente que os perfis ADMIN, PESQUISADOR e COORDENADOR conseguem autenticar-se e que a API e o banco PostgreSQL estão disponíveis.
- Evitar mudar para `ENCERRADO` o estudo utilizado nos cenários de recrutamento; usar outro estudo fictício para demonstrar transições de estado.

**Limitações a explicar:** a aplicação usa dados fictícios; o consentimento demonstrado é simulado; `CADASTRADO` indica o status do cadastro do candidato e não substitui o registro de inclusão; as regras definitivas de elegibilidade, duplicidade e limite de vagas são verificadas pelo backend. A edição de candidatos não integra o contrato RF08 verificado e a autenticação mobile continua demonstrativa nesta release.

As capturas correspondentes já estão relacionadas na seção 3. As evidências automatizadas da aplicação web constam da seção 5. **A demonstração deverá ser considerada preparada apenas após conferência dos dados e execução ou ensaio dos fluxos pela equipe.**

### Roteiro detalhado da demonstração web — João Gabriel (RF04–RF06)

**Finalidade:** preparar uma demonstração dos fluxos web de cadastro e gerenciamento de estudos, critérios de elegibilidade e visitas previstas com suas atividades, utilizando perfis reais do ambiente de desenvolvimento e dados fictícios. Este roteiro documenta a preparação; não representa, por si só, comprovação de ensaio ou apresentação já realizada.

| Ordem | Requisito | Ação a apresentar na aplicação web | Perfil |
|---:|---|---|---|
| 1 | RF04 | Consultar a listagem de estudos, usando a busca por título ou responsável, o filtro por estado e a paginação | PESQUISADOR |
| 2 | RF04 | Abrir "Novo estudo", enviar o formulário vazio e com término anterior ao início para mostrar a validação; cadastrar um estudo fictício e observar o aviso de sucesso | PESQUISADOR |
| 3 | RF04 | Recarregar a página, autenticar-se novamente e mostrar que o estudo permanece na listagem; editar o estudo e explicar que o estado não é alterado pela edição | PESQUISADOR |
| 4 | RF04 | Abrir o formulário e mostrar que o responsável é escolhido entre os pesquisadores ativos | ADMIN |
| 5 | RF04 / RF03 | Consultar estudos sem as ações de cadastro e edição e tentar abrir `/studies/new` pelo endereço, observando o redirecionamento para acesso negado | COORDENADOR |
| 6 | RF05 | Abrir "Critérios" de um estudo, mostrar a listagem agrupada por inclusão e exclusão, cadastrar um critério de cada tipo (um deles sem informar a ordem) e editar um critério | PESQUISADOR |
| 7 | RF05 | Tentar cadastrar um critério com ordem já usada no mesmo tipo e mostrar a mensagem devolvida pela API | PESQUISADOR |
| 8 | RF05 | Consultar os critérios sem ações de edição; em seguida, mostrar que o ADMIN não vê o link "Critérios" e é redirecionado ao tentar acessar o endereço diretamente | COORDENADOR / ADMIN |
| 9 | RF06 | Abrir "Visitas", cadastrar uma visita com dia previsto e tolerâncias, adicionar atividades (com e sem ordem) e editar uma visita e uma atividade | PESQUISADOR |
| 10 | RF06 | Repetir a ordem de uma visita para mostrar a mensagem da API; recarregar a página, autenticar-se novamente e mostrar que visitas e atividades permanecem | PESQUISADOR |
| 11 | RF06 | Consultar visitas e atividades sem ações de edição; mostrar o redirecionamento do ADMIN para acesso negado | COORDENADOR / ADMIN |

**Preparação sugerida no ambiente de testes (verificar antes da apresentação):**

- Confirmar que as integrações de critérios (Task #3592) e de visitas (Task #3600) estão na branch utilizada; sem elas, as telas usam dados em memória e não demonstram persistência.
- Confirmar que a API e o banco PostgreSQL estão disponíveis, que `VITE_API_BASE_URL` aponta para a API e que ADMIN, PESQUISADOR e COORDENADOR conseguem autenticar-se. A demonstração deve começar pelo formulário de login, não pela sessão demonstrativa de desenvolvimento.
- Ter pelo menos um PESQUISADOR ativo cadastrado, para o ADMIN escolher o responsável de um estudo.
- Reservar um estudo fictício para os cenários de critérios e visitas. Evitar alterar os critérios do estudo usado na demonstração de recrutamento, pois eles compõem o formulário de avaliação de elegibilidade.
- Preparar antes um critério e uma visita com a ordem que será repetida nos cenários 7 e 10.
- Nomear os dados criados de forma identificável (por exemplo, "DEMO"). A API não oferece exclusão de critérios, visitas e atividades, portanto os registros permanecem no banco.

**Limitações a explicar:** a aplicação usa dados fictícios; a listagem de estudos é paginada e a busca e o filtro de estado atuam apenas na página exibida; o estado de um estudo é gerenciado pela transição do RF07, e o cadastro cria o estudo em `PLANEJAMENTO`; as visitas previstas formam o cronograma do protocolo e não são agendamentos de participantes; a API não oferece exclusão nem busca individual de critérios, visitas e atividades; as regras definitivas (responsável com perfil PESQUISADOR ativo, ordem única, permissões por perfil) são verificadas pelo backend, que também não restringe a edição de critérios e visitas pelo estado do estudo; os limites numéricos de ordem, dia e tolerância são regras de interface.

### Pendências para fechar o registro histórico

- [ ] Confirmar commit, data de entrega, tag `release1` e GitHub Release.
- [x] Referenciar as capturas web de sucesso e erro/validação de RF01–RF11 na seção 3 (22 imagens presentes neste pacote).
- [ ] Conferir no GitHub as 22 capturas web RF01–RF11 após o push; acrescentar evidências do mobile demonstrativo apenas se ele fizer parte da apresentação.
- [x] Confirmar que “João Gabriel” e “João Caetano” são o mesmo integrante: João Gabriel Caetano de Aquino Silva.
- [x] Registrar o fechamento informado por Leonardo: 56 Tasks concluídas e 7 migradas para a Sprint 3; corrigir a origem QA/Antonio de #3602, #3640 e #3705, reatribuídas a Leonardo no PBI #3930; registrar as quatro Tasks mobile de Joaquim no PBI #3835.
- [ ] Vincular ao README os arquivos das capturas do Azure que mostram os PBIs #3930 e #3835 e suas Tasks migradas.
- [ ] Obter a ata/revisão, impedimentos e ações de melhoria das duas sprints.
- [ ] Validar os indicadores e a análise dos dois burndowns no Azure DevOps.
- [ ] Adicionar teste E2E para o fluxo web/API de RF06 e executar teste concorrente real de RF11 antes de declarar esses pontos integralmente validados.
- [ ] Corrigir/configurar o lint mobile e investigar os timeouts observados.
- [ ] Vincular uma execução de GitHub Actions e os relatórios ao commit/tag aprovado.