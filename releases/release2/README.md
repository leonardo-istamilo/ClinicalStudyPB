# Release 2 — ClinicalStudyPB | Acompanhamento de participantes

> **Release 2 com registro técnico da Sprint 4, atualizado em 08/12/2026.** Consulte o [fechamento de QA](relatorio-qualidade-release2.md) para os resultados atuais. As seções da Sprint 3 preservam o recorte do Azure de 23/11/2026.

| Identificação | Registro |
|---|---|
| Projeto | ClinicalStudyPB — Engenharia de Software II, UEPB, 2026.2 |
| Release | Release 2 — acompanhamento e evolução da aplicação |
| Sprint encerrada neste recorte | **Sprint 3: 10/11 a 23/11/2026** |
| Sprint 4 | **24/11 a 07/12/2026**, conforme cronograma da proposta, com reteste Android em 08/12/2026 |
| Ponto de corte dos estados | Capturas do Azure encaminhadas em **23/11/2026** |
| Gerente / Product Owner na Sprint 3 | **Raiff Telecio** |
| Base documental | README principal; Release 1; código backend/web/mobile; relatórios `docs/qa/` |
| Tag `release2` / GitHub Release | **Não confirmadas / não publicar como conclusão até encerrar o escopo da release** |

## 1. Objetivo da entrega

Dar continuidade ao fluxo da Release 1 (cadastro de estudos, critérios, candidatos, elegibilidade, consentimento fictício e inclusão), passando ao **acompanhamento dos participantes efetivamente incluídos**: agendamento individual, registro da situação das visitas, resultados de avaliações exclusivamente fictícios, histórico e retirada. Em paralelo, preparar consultas próprias do participante no backend e integrar o aplicativo mobile na próxima sprint.

O projeto é acadêmico, utiliza somente dados fictícios e **não realiza decisões, diagnósticos ou recomendações clínicas automatizadas**.

### Resultado da Sprint 3 em uma frase

**O fluxo web/API de RF12 a RF16 foi entregue e testado; os serviços backend de RF17/RF18 foram implementados, mas o aplicativo mobile continua demonstrativo e a integração foi replanejada para a Sprint 4.**

## 2. Requisitos planejados e situação verificada

A distinção entre **código presente**, **testes registrados**, **estado do PBI no Azure** e **release formalmente publicada** é intencional.

| RF / item | Escopo | Situação após Sprint 3 | Evidência e limite |
|---|---|---|---|
| **RF12** | Agendar visitas reais de participantes incluídos | **Concluído — web/API** | Agendamentos persistidos, validação de participante incluído, data e duplicidade. [QA #3842](../../docs/qa/sprint3-task3842-rf12/README.md) e [E2E #3870](../../docs/qa/pbi27-task3870-e2e/README.md). |
| **RF13** | Registrar realização, ausência e cancelamento | **Concluído — web/API** | Estados `AGENDADA`, `REALIZADA`, `AUSENTE`, `CANCELADA`, auditoria e transições inválidas. [QA #3868](../../docs/qa/sprint3-task3868-rf13/README.md). |
| **RF14** | Registrar resultados fictícios das atividades previstas | **Concluído — web/API** | Resultado associado à visita agendada e à atividade; registro por pesquisador; persistência PostgreSQL. [QA RF14](../../docs/qa/pbi22-rf14/README.md). A rodada web isolada usa `fetch` simulado, não é E2E completo do requisito. |
| **RF15** | Consultar histórico por participante | **Concluído após correção de autorização** | Histórico web/API e filtros; teste inicial identificou exposição entre estudos, corrigida com vínculo profissional na V19 e revalidada. [Falha original](../../docs/qa/pbi23-rf15/README.md) e [regressão final](../../docs/qa/pbi27-task3871-regressao/README.md). |
| **RF16** | Registrar retirada e preservar histórico | **Concluído — web/API** | Retirada, preservação dos registros anteriores e bloqueio de novos agendamentos. [QA #3855](../../docs/qa/pbi24-task3855-rf16/README.md). |
| **RF17** | Consultar Meus Estudos no mobile | **Parcial — backend pronto, mobile pendente** | Vínculo usuário/participante e `GET /api/me/studies` implementados; app em `mobile/src/` ainda usa `mockAuth` e `mockStudies`. Tasks de integração e QA transferidas. |
| **RF18** | Consultar Minhas Visitas no mobile | **Parcial — backend pronto, mobile pendente** | `GET /api/me/visits` implementado; tela mobile ainda usa `mockUpcomingVisits` e `mockVisitHistory`. Integração nativa e testes transferidos. |
| **PBI #3837** | Qualidade, CI e gestão da sprint | **Parcial** | E2E web, regressão e gestão com Tasks Done; CI mobile (#3869) em To Do. |
| **PBI #3930** | Pendências da Sprint 2 | **Concluído** | QA das visitas previstas, concorrência RF11 e execução em emulador com mocks. [Relatório](../../docs/qa/sprint2-pendencias-2026-11-12/README.md). |

Os requisitos RF19–RF22 permanecem fora das entregas integradas deste recorte. Os protótipos mobile e seus testes locais não comprovam RF17/RF18 funcionando com backend. Os requisitos RF01–RF11 são preservados da [Release 1](../release1/README.md), com regressão registrada na Sprint 3.

## 3. Funcionalidades entregues e evidências de interface

### 3.1. RF12 — Agendamento individual

O coordenador seleciona um estudo ao qual está vinculado, um participante incluído, uma visita prevista e a data/hora do agendamento. O backend persiste a associação ao participante e à visita do protocolo, rejeita duplicidade e entradas inválidas. O pesquisador possui acesso de consulta sem permissão de agendar.

- [Agendamento efetuado](../../docs/qa/sprint3-task3842-rf12/capturas/06-agendamento-sucesso.png)
- [Persistência após recarregar](../../docs/qa/sprint3-task3842-rf12/capturas/07-agendamento-persistencia.png)
- [Conflito de duplicidade](../../docs/qa/sprint3-task3842-rf12/capturas/08-agendamento-duplicado.png)
- [Validação de data](../../docs/qa/sprint3-task3842-rf12/capturas/09-agendamento-data-invalida.png)
- [Permissão do pesquisador](../../docs/qa/sprint3-task3842-rf12/capturas/14-permissao-pesquisador.png)

### 3.2. RF13 — Situação e histórico de transições

O coordenador pode registrar a situação de uma visita **AGENDADA** como **REALIZADA**, **AUSENTE** ou **CANCELADA**. Estados finais não permitem outra transição. A auditoria guarda situação anterior/nova e responsável. As alterações persistem no backend.

- [Realização](../../docs/qa/sprint3-task3868-rf13/capturas/05-rf13-realizacao-sucesso.png)
- [Ausência](../../docs/qa/sprint3-task3868-rf13/capturas/06-rf13-ausencia-sucesso.png)
- [Cancelamento](../../docs/qa/sprint3-task3868-rf13/capturas/07-rf13-cancelamento-sucesso.png)
- [Persistência](../../docs/qa/sprint3-task3868-rf13/capturas/09-rf13-persistencia.png)
- [Bloqueio de transições inválidas](../../docs/qa/sprint3-task3868-rf13/capturas/12-rf13-transicoes-invalidas.png)

### 3.3. RF14 — Resultados fictícios

O pesquisador registra o resultado de atividades previstas em uma visita **REALIZADA**. O registro é vinculado ao agendamento e à atividade; a API valida exclusividade, vínculos, obrigatórios e permissões. O coordenador consulta, sem registrar resultados.

- Código web: `web/src/features/studies/visits/results/`.
- API: `POST/GET /api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/results`.
- [Relatório dos testes RF14, com logs reais de PostgreSQL](../../docs/qa/pbi22-rf14/README.md).
- **Captura manual da interface:** ainda não anexada à documentação deste recorte. Antes da publicação formal, registrar exemplo de sucesso e validação no navegador (não tratar testes com `fetch` simulado como captura E2E).

### 3.4. RF15 — Histórico das visitas e avaliações

Pesquisador/coordenador com acesso ao estudo consultam o histórico de um participante, as situações e avaliações correspondentes, com apresentação e filtros na interface. Após a falha original de isolamento, a V19 acrescentou associação explícita à equipe do estudo e a consulta passou a bloquear usuários externos com **403**.

- Código web: `web/src/features/studies/history/`.
- API: `GET /api/studies/{studyId}/included-participants/{participantId}/history`.
- [Relatório inicial — defeito RF15-QA-01](../../docs/qa/pbi23-rf15/README.md).
- [Regressão corrigida e testes de escopo](../../docs/qa/pbi27-task3871-regressao/README.md).
- [Tela de vínculo concedido](../../docs/qa/pbi27-task3871-regressao/capturas/vinculo-concedido.png) e [acesso revogado](../../docs/qa/pbi27-task3871-regressao/capturas/acesso-revogado.png).
- **Captura dedicada de timeline e filtros:** solicitar ao responsável web antes de publicar a release.

### 3.5. RF16 — Retirada do participante

O coordenador confirma a retirada. O sistema mantém o histórico do participante, suas avaliações anteriores e os registros finais; visitas ainda agendadas são canceladas conforme as regras implementadas. A interface impede novas ações indevidas e o backend valida a retirada duplicada.

- [Retirada persistida](../../docs/qa/pbi24-task3855-rf16/capturas/retirada-persistida.png)
- [Histórico preservado](../../docs/qa/pbi24-task3855-rf16/capturas/historico-preservado.png)
- [Agendamento após retirada bloqueado](../../docs/qa/pbi24-task3855-rf16/capturas/agendamento-bloqueado.png)
- [Conflito de confirmação duplicada](../../docs/qa/pbi24-task3855-rf16/capturas/duplicidade-409.png)

### 3.6. RF17/RF18 — Backend e demonstração mobile, sem integração

Foram criados endpoints do portal do participante, protegidos por JWT com perfil `PARTICIPANTE`. Os testes de API verificaram o isolamento dos registros por identidade. No entanto, o aplicativo Expo continua navegável com **mocks**. A validação no emulador da Task #3705 foi realizada com dados simulados; ela não substitui a integração mobile pendente.

- API: `GET /api/me/studies`, `GET /api/me/visits`.
- [Validação Android com mocks da Task #3705](../../docs/qa/sprint2-pendencias-2026-11-12/README.md).
- A Sprint 4 deverá atualizar autenticação, armazenamento de token, cliente HTTP e telas para consumir a API real, e executar testes mobile/E2E reais.

## 4. Arquitetura, banco e stack

A estrutura principal da Release 1 permanece: monorepo com Java 21 + Spring Boot 3.3.5 + JPA/PostgreSQL 16/Flyway no backend, React/TypeScript/Vite no web e React Native/Expo no mobile. O sistema usa JWT e papéis para autorizar requisições. A web faz requisições à API real nos fluxos profissionais; o mobile usa dados/sessão locais até concluir a Sprint 4.

```mermaid
flowchart LR
    W["Web profissional — RF01 a RF16"] -->|"REST / JWT"| A["Spring Boot — regras e autenticação"]
    A --> D[("PostgreSQL 16")]
    A --> F["Flyway — V1 a V19"]
    M["Mobile Expo — telas com mocks"] -.->|"integração planejada na Sprint 4"| A
    A --> P["Portal do participante — APIs RF17/RF18"]
```

### Novos componentes e migrações

| Migration | Conteúdo técnico / evolução |
|---|---|
| **V14** | `scheduled_visits`: agendamento individual ligado a participante incluído e visita prevista (RF12). |
| **V15** | `visit_evaluation_results`: valores fictícios associados à visita/agendamento e atividade (RF14). |
| **V16** | `visit_status_history`: auditoria das transições de visita (RF13). |
| **V17** | Vínculo entre usuário do perfil participante e registro de inclusão, base para RF17. |
| **V18** | Retirada de participante e persistência das informações de retirada (RF16). |
| **V19** | `study_team`: vínculo explícito profissional/estudo para corrigir exposição de dados e reforçar autorização em RF15 e demais rotas. |

A implementação de [controle de acesso por estudo](../../docs/qa/pbi27-task3871-regressao/README.md) exige vínculo explícito para coordenadores e pesquisadores não responsáveis. **Depois da V19, estudos existentes não recebem coordenadores automaticamente:** o responsável ou administrador deve usar a área **Equipe** para conceder acesso. O acesso a um estudo não concede permissões de outro papel.

A especificação completa dos contratos REST fica no Swagger UI (`http://localhost:8080/swagger-ui.html`) e no [README do backend](../../backend/README.md). O fluxo do participante no mobile não deve ser declarado homologado apenas por existir API própria.

## 5. Testes, qualidade, segurança e cobertura

### Encerramento da Sprint 4

Consulte o [relatório final de qualidade da Release 2](relatorio-qualidade-release2.md) para os resultados da versão candidata, a medição do JaCoCo e as pendências de validação. Os resultados da Sprint 3 permanecem nas seções históricas e no [relatório da Sprint 3](relatorio-qualidade-release-2-sprint-3.md).

Na Sprint 4, a regressão local registrou **525 Surefire**, **5 Failsafe**, **430 Vitest**, **67 Node** e **12 Playwright** aprovados. O Jest mobile passou com **97 testes** no reteste com prazo local ampliado. O JaCoCo mediu **771/839 linhas (91,90%)** no recorte de 22 classes de serviço e **1.248/1.332 linhas (93,69%)** no bundle do gate Maven. A execução adicional em Android físico aprovou quatro E2E, cobrindo #3861, #3866, #4189, #4199 e #4202. O aceite integral segue pendente do painel RF21 na interface e do disparo de CI no PR.

**Fonte oficial das evidências:** [histórico QA por sprint, rodadas R07–R15](../../docs/qa/README.md). O documento consolida resultados de execuções datadas; estes números não foram reexecutados para produzir este README.

| Escopo / rodada | Evidência documentada | Limites |
|---|---|---|
| **RF12, #3842** | 11 cenários funcionais aprovados; testes backend e web e persistência PostgreSQL aprovados. | O relatório específico não informa total agregado da suíte. |
| **RF13, #3868** | 13 cenários funcionais aprovados; backend/web, transições, auditoria e permissões verificados. | Resultado da execução local registrada no QA da task. |
| **RF14, R10** | **42 backend** e **16 web** aprovados; banco real para persistência/constraints. | Testes web com `fetch` simulado; sem E2E manual dedicado nesta rodada. |
| **RF15, R11 → R15** | 16 backend aprovados + 2 falhas inicialmente, depois bloqueio de acesso confirmado pela regressão. **25 web** aprovados na rodada original. | A falha inicial permanece no registro histórico; não é defeito aberto na versão revalidada. |
| **RF16, R13** | Retirada preserva histórico, cancela agendamentos pendentes e bloqueia retirada duplicada; testes HTTP/PG e E2E documentados. | Ver escopo e contagens no relatório da Task #3855. |
| **Regressão final, R15** | **500 testes backend aprovados**, 0 falhas/erros/ignorados; **5 integrações Failsafe aprovadas**; gate JaCoCo aprovado. | Contagens de suítes distintas; não misturar com rodadas intermediárias. |
| **Web final, R15** | **359 Vitest + 67 node:test = 426 testes aprovados**; lint/tipos aprovados. | Resultado local; workflow existente não implica execução remota confirmada. |
| **E2E web final, R15** | **8 cenários aprovados** em Chromium + API + PostgreSQL. | Cobrem acompanhamento, retirada e permissões; não comprovam todo o mobile. |
| **Mobile** | **23 testes Jest** de componentes em 4 suítes aprovados; 13 cenários Android demonstrativos realizados no QA da #3705. | Mock de login/estudos/visitas; **não** equivale a RF17/RF18 integrados. |

**Cobertura:** a última rodada R15 registra que o **gate JaCoCo do backend passou**. Não foi informado nesta documentação um percentual novo, validado e isolado de *todas as linhas de negócio* desta versão; não se deve reutilizar o percentual da Release 1 como se fosse da Release 2. A referência da disciplina é **80% das linhas de negócio**, não simplesmente 80% da quantidade de testes. Anexar relatório JaCoCo específico do commit/tag final antes da publicação formal.

### Comandos para reproduzir as principais verificações

Na raiz do repositório, com Java 21, Maven, Node 24, Docker e PostgreSQL QA dedicado:

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
$env:RUN_RF12_DB_TESTS='true'
$env:RUN_RF14_DB_TESTS='true'
$env:RUN_RF15_DB_TESTS='true'
$env:RUN_RF16_DB_TESTS='true'
$env:DB_URL='jdbc:postgresql://localhost:55432/clinicalstudypb_qa'
$env:DB_USER='qa'
$env:DB_PASSWORD='qa'
mvn -B -f backend/pom.xml -Ppostgres-it verify
```

```powershell
cd web
npm ci
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

No `mobile/`, a suíte disponível é `npm run test:ci -- --runInBand` (telas demonstrativas), além de lint e tipos. Consulte o [QA final da Sprint 3](../../docs/qa/pbi27-task3871-regressao/README.md) para comandos e condições precisas. **Os testes com banco de QA alteram dados fictícios nesse banco dedicado; não executá-los no banco de produção/desenvolvimento.**

## 6. Processo de desenvolvimento — Sprint 3

### 6.1. Planejamento, período e responsáveis

**Período:** 10 a 23 de novembro de 2026. **Review prevista:** 24/11/2026, após o encerramento da sprint, conforme informação do PO.

| Integrante | Responsabilidade principal na Sprint 3 | Contribuições registradas no Azure |
|---|---|---|
| **Raiff Telecio** | Gerente/PO, modelagem backend pontual e QA | Modelagem de agendamento #3838, resultados #3843; QA #3842 e #3868; gestão #3872, #3873 e #3874. |
| **Alissom Rodrigues** | Backend e persistência | APIs/agendamentos, situações, resultados, histórico, retirada, vínculo de participante e endpoints do portal (#3839, #3860, #3844, #3848, #3852, #3856, #3857, #3862). |
| **Antonio Lins** | Interface web de agendamentos, situações e retirada | #3840, #3841, #3863, #3867, #3853 e #3854. |
| **João Gabriel Caetano** | Interface web de resultados e histórico | #3845, #3846, #3849 e #3850. |
| **Leonardo Ferreira** | QA, E2E, regressão, suporte DevOps | #3847, #3851, #3855, #3870, #3871 e pendências anteriores #3602, #3640, #3705; QA/CI mobile aguardam integração. |
| **Joaquim Laureano** | Desenvolvimento mobile | Tasks de autenticação, integração e testes mobile remanejadas para a Sprint 4; telas demonstrativas existentes permanecem no repositório. |

### 6.2. Resultado do backlog em 23/11/2026

O PO informou que as pendências mobile foram transferidas porque Joaquim precisou viajar, impedindo sua execução no prazo e, por dependência técnica, as validações mobile de Leonardo. O registro não pressupõe que os itens transferidos estejam concluídos.

**Indicadores de quantidade de itens no Azure:** **9 PBIs**, sendo **6 Done e 3 To Do**; **44 Tasks**, sendo **33 Done e 11 To Do**. Proporções: **66,7% das PBIs** e **75% das Tasks** concluídas. As porcentagens são de **contagem**, não de horas estimadas, capacidade ou entrega de story points.

| PBI Azure | Entrega | Estado no Azure | Tasks concluídas / total | Situação da entrega |
|---|---|---|---:|---|
| #3830 | PBI 20 — RF12: Agendar visitas reais para participantes incluídos | **Done** | 5/5 | Concluído em web/API |
| #3831 | PBI 21 — RF13: Registrar realização, ausência e cancelamento | **Done** | 4/4 | Concluído em web/API |
| #3832 | PBI 22 — RF14: Registrar resultados fictícios das avaliações | **Done** | 5/5 | Concluído em web/API |
| #3833 | PBI 23 — RF15: Consultar histórico de visitas e avaliações | **Done** | 4/4 | Concluído em web/API |
| #3834 | PBI 24 — RF16: Registrar retirada de participante | **Done** | 4/4 | Concluído em web/API |
| #3835 | PBI 25 — RF17: Consultar estudos do participante no aplicativo | **To Do** | 2/9 | Pendência de integração mobile |
| #3836 | PBI 26 — RF18: Exibir próximas visitas e histórico no aplicativo | **To Do** | 1/4 | Pendência de integração mobile |
| #3837 | PBI 27 — Qualidade, integração contínua e gestão | **To Do** | 5/6 | Parcial: CI mobile a concluir |
| #3930 | Pendências de QA transferidas da Sprint 2 | **Done** | 3/3 | Pendências anteriores solucionadas |

<details>
<summary><strong>Backlog detalhado — 44 Tasks, IDs, responsáveis e estados</strong></summary>


### PBI #3830 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3838 | Modelar agendamento por participante e criar migration Flyway | Raiff | Done |
| #3839 | Implementar endpoints REST de agendamento e consulta | Alissom | Done |
| #3840 | Criar interface web de agendamento de visitas | Antonio | Done |
| #3841 | Integrar agendamentos web à API | Antonio | Done |
| #3842 | Testar agendamentos, conflitos e permissões | Raiff | Done |

### PBI #3831 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3860 | Implementar estados e regras de transição das visitas | Alissom | Done |
| #3863 | Criar ações web de realização, ausência e cancelamento | Antonio | Done |
| #3867 | Integrar alteração de situação das visitas à API | Antonio | Done |
| #3868 | Testar transições e permissões das visitas | Raiff | Done |

### PBI #3832 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3843 | Modelar resultados de avaliações e criar migration Flyway | Raiff | Done |
| #3844 | Implementar endpoints REST de resultados das avaliações | Alissom | Done |
| #3845 | Criar formulário web de resultados fictícios | João Gabriel | Done |
| #3846 | Integrar formulário de resultados à API | João Gabriel | Done |
| #3847 | Testar registro e persistência dos resultados | Leonardo | Done |

### PBI #3833 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3848 | Implementar endpoint de histórico por participante | Alissom | Done |
| #3849 | Criar tela web de histórico de visitas e avaliações | João Gabriel | Done |
| #3850 | Integrar histórico web à API e implementar filtros | João Gabriel | Done |
| #3851 | Testar histórico, ordenação e permissões | Leonardo | Done |

### PBI #3834 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3852 | Implementar retirada e regras de persistência no backend | Alissom | Done |
| #3853 | Criar ação web de retirada com confirmação | Antonio | Done |
| #3854 | Integrar retirada à API e atualizar interfaces | Antonio | Done |
| #3855 | Testar retirada e preservação do histórico | Leonardo | Done |

### PBI #3835 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3694 | Definir contrato de login mobile e configurar URL da API | Joaquim | To Do |
| #3695 | Criar cliente HTTP e serviço de autenticação mobile | Joaquim | To Do |
| #3697 | Guardar token com segurança e proteger rotas mobile | Joaquim | To Do |
| #3698 | Atualizar e ampliar testes mobile para login real | Joaquim | To Do |
| #3856 | Vincular usuário participante ao registro de inclusão | Alissom | Done |
| #3857 | Criar endpoint autenticado de Meus Estudos | Alissom | Done |
| #3858 | Integrar tela Meus Estudos mobile à API | Joaquim | To Do |
| #3859 | Criar testes de integração mobile de estudos | Joaquim | To Do |
| #3861 | Testar isolamento dos estudos e permissões | Leonardo | To Do |

### PBI #3836 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3862 | Implementar endpoint de próximas visitas e histórico | Alissom | Done |
| #3864 | Integrar tela Minhas Visitas mobile à API | Joaquim | To Do |
| #3865 | Criar testes da tela de visitas mobile | Joaquim | To Do |
| #3866 | Validar fluxo mobile em emulador ou dispositivo | Leonardo | To Do |

### PBI #3837 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3869 | Integrar verificações mobile ao GitHub Actions | Leonardo | To Do |
| #3870 | Automatizar fluxo E2E web de acompanhamento | Leonardo | Done |
| #3871 | Executar regressão e revisar permissões | Leonardo | Done |
| #3872 | Organizar backlog, responsáveis e capacidade | Raiff | Done |
| #3873 | Acompanhar burndown, impedimentos e PRs | Raiff | Done |
| #3874 | Conduzir Sprint Review e retrospectiva | Raiff | Done |

### PBI #3930 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3705 | Validar telas Meus Estudos e Minhas Visitas no emulador | Leonardo | Done |
| #3602 | Verificar testes de API e componentes de visitas previstas | Leonardo | Done |
| #3640 | Criar teste de integração de limite e concorrência | Leonardo | Done |

</details>

**Nota sobre a Task #3874:** o Azure registra o cartão como **Done**. Este README documenta o resultado técnico e os indicadores de gestão, sem afirmar que a Review ou a retrospectiva já ocorreu em 23/11/2026. Não foi incluída ata nem feedback de reunião, seguindo o padrão documental adotado pela equipe.

#### Evidências do estado do Azure

![PBI 20 a PBI 23 e Tasks da Sprint 3](imagens/azure-sprint3-parte1.webp)

![PBI 24 a PBI 27 e Tasks](imagens/azure-sprint3-parte2.webp)

![PBI 27 e PBI de pendências QA #3930](imagens/azure-sprint3-parte3.webp)

As capturas do backlog foram fornecidas pelo PO e mostram a distribuição final por estado. O gráfico de burndown original encontra-se na seção seguinte.

### 6.3. Burndown — gráfico e análise do planejado × realizado

![Burndown Trend da Sprint 3 — Azure DevOps, 10/11 a 23/11/2026](imagens/burndown-sprint3.webp)

*Fonte: captura original do Azure DevOps → Sprint 3 → Burndown Trend, fornecida pelo gerente/PO em 23/11/2026. Não foi criada uma série de dados sintética.*

| Indicador exibido pelo Azure | Valor no gráfico |
|---|---:|
| Período acompanhado | **10/11/2026 a 23/11/2026** |
| Remaining Work (trabalho restante ao final) | **3,5** |
| Average burndown (média exibida) | **7** |
| Items not estimated | **0** |
| Total Scope Increase (variação líquida de escopo) | **-93** |
| Completed (indicador específico do gráfico) | **0%** |

**Análise da evolução.** A área azul de trabalho restante diminuiu de aproximadamente 95 unidades, no início da série, para **3,5** ao final. Visualmente, a curva se aproximou da linha ideal. A leitura dessa queda, entretanto, deve considerar a **variação líquida de escopo de -93**, exibida pelo próprio Azure: houve redução expressiva do trabalho contabilizado no gráfico. Não é possível determinar, apenas por essa captura, quanto da redução decorreu de execução de tarefas e quanto decorreu de replanejamento, alterações de estimativa ou movimentação de itens para outra iteração.

**Conciliação com o backlog.** Pelas capturas das PBIs/Tasks, **33 de 44 Tasks estão Done (75%)** e **11 permanecem To Do**, previstas para a Sprint 4: sete da PBI RF17, três da PBI RF18 e uma da PBI de qualidade/CI mobile. O indicador `Completed 0%` da visualização do burndown **não é a mesma métrica** que o percentual de Tasks Done e não deve ser anunciado como índice global de conclusão da sprint. A configuração do relatório e o histórico de movimentos do Azure seriam necessários para explicar precisamente o cálculo desse 0%.

**Conclusão gerencial.** A Sprint 3 concluiu os fluxos web/API **RF12–RF16** e os serviços backend de RF17/RF18, com testes e evidências registrados. A integração e o QA nativos do aplicativo mobile foram replanejados para a Sprint 4, em razão da indisponibilidade relatada do responsável e das dependências de teste. O gráfico documenta a evolução do *Remaining Work* acompanhado pelo Azure, enquanto os números do backlog documentam o **escopo efetivamente concluído e pendente**.

### 6.4. Demonstração dos resultados da Sprint 3

A apresentação prevista para **24/11/2026** tem como foco o sistema funcionando com dados fictícios e autenticação real: agendamentos (RF12), atualização das situações das visitas (RF13), resultados fictícios (RF14), histórico (RF15) e retirada (RF16). O fechamento mostra o Azure e a separação entre o que foi entregue e o que segue para a Sprint 4. Consulte o [roteiro de demonstração](ROTEIRO_DEMONSTRACAO_SPRINT3.md).

**Atenção:** as telas do aplicativo mobile ainda usam dados/sessão simulados; não devem ser apresentadas como integração real à API.

### 6.5. Melhorias de planejamento e continuidade

Com base nos impedimentos e nas dependências documentadas, ficam identificadas as seguintes **providências propostas para a Sprint 4**, sem atribuí-las a decisões de uma reunião que não foi documentada:

| Providência de acompanhamento | Responsáveis envolvidos | Evidência/critério de execução |
|---|---|---|
| Revisar capacidade e a iteração das 11 Tasks To Do | Gerente/PO e equipe | Conferir o campo `Iteration` e o backlog Sprint 4 no Azure |
| Concluir a autenticação e as integrações mobile com endpoints existentes | Joaquim e backend | PRs e testes reais do aplicativo |
| Executar QA em emulador/dispositivo após a integração | Leonardo | Evidências de uso com API, isolamento e permissões |
| Integrar verificações mobile ao CI depois de estabilizar o cliente | Leonardo | Pipeline GitHub Actions e execução aprovada |

## 7. Impedimentos, riscos, correções e continuidade

### 7.1. Impedimento de capacidade mobile

Conforme relato do gerente, Joaquim viajou e não pôde completar as Tasks mobile na Sprint 3. Isso impactou também as atividades dependentes de Leonardo (testes do isolamento das consultas do participante, validação em emulador/dispositivo e CI mobile). As tarefas permanecem rastreadas no Azure e passam ao planejamento da Sprint 4.

### 7.2. Falha de autorização RF15 — corrigida antes do fechamento técnico

O teste original da RF15 encontrou consulta indevida a históricos por usuários profissionais sem vínculo com o estudo (HTTP 200). A correção exigiu autorização adicional por associação ao estudo, com migration V19, tela **Equipe** e testes reais de regressão. A última rodada documentada [R15](../../docs/qa/pbi27-task3871-regressao/README.md) aprovou os cenários de acesso antes reprovados (HTTP 403), sem falhas.

**Implicação operacional:** responsáveis/administradores devem configurar a equipe dos estudos existentes depois da V19; não ocorre vinculação automática de coordenadores. Para uma demonstração, vincular o coordenador ao estudo antes de tentar agendar visitas, avaliar candidatos ou registrar retirada.

### 7.3. Pendências e pontos de atenção

1. Integração mobile não concluída: autenticação real, URL da API, armazenamento seguro de token, consumo de `Meus Estudos` e `Minhas Visitas`, testes e validação no dispositivo.
2. O burndown foi anexado e analisado; sua variação de escopo (-93) recomenda conferir o histórico de alterações da iteração caso a equipe deseje separar execução de replanejamento.
3. Falta uma captura de uso real de sucesso/validação dedicada para RF14 e RF15 no documento da release; os relatórios automatizados já estão linkados.
4. A tag `release2` e a GitHub Release ainda não foram verificadas/publicadas e não devem ser presumidas.
5. O registro de QA é relativo às execuções e ambientes indicados; para a tag final, reexecutar a suíte/pipeline e anexar resultados vinculados ao commit da release.

## 8. Sprint 4 — Itens transferidos e planejamento de continuação

**Período previsto na proposta:** 24/11–07/12/2026. Abaixo estão as **11 Tasks `To Do` vistas nas capturas da Sprint 3**. Confirmar que cada uma foi realmente reatribuída à iteração Sprint 4 no Azure; mudar somente a coluna/estado sem atualizar o campo `Iteration` não transfere formalmente a Task.

| PBI | Task | Responsável | Próxima entrega |
|---|---|---|---|
| #3835 | **#3694** | Joaquim | Contrato de login mobile e URL da API |
| #3835 | **#3695** | Joaquim | Cliente HTTP e autenticação real |
| #3835 | **#3697** | Joaquim | Token seguro e proteção de rotas |
| #3835 | **#3698** | Joaquim | Testes do login integrado |
| #3835 | **#3858** | Joaquim | Integração de Meus Estudos à API |
| #3835 | **#3859** | Joaquim | Testes de integração de estudos mobile |
| #3835 | **#3861** | Leonardo | QA de isolamento/permissões do RF17 no app |
| #3836 | **#3864** | Joaquim | Integração de Minhas Visitas à API |
| #3836 | **#3865** | Joaquim | Testes de visitas no mobile |
| #3836 | **#3866** | Leonardo | Validação em emulador/dispositivo do fluxo real |
| #3837 | **#3869** | Leonardo | Integração das verificações mobile ao GitHub Actions |

### Ordem de dependências recomendada para a Sprint 4

1. Confirmar disponibilidade/capacidade de Joaquim e Leonardo e alinhar URL/contrato de login.
2. Integrar autenticação mobile e persistência/proteção do token (#3694, #3695, #3697, #3698).
3. Conectar as telas RF17/RF18 (#3858, #3864) aos endpoints já existentes.
4. Executar testes de integração mobile e emulador (#3859, #3861, #3865, #3866).
5. Integrar testes mobile ao pipeline (#3869), fazer regressão geral e documentar a Release 2 final.

### Registro técnico da Sprint 4

- O Galaxy A54 em Android 16 passou em quatro cenários E2E via Wi-Fi. Os testes cobriram troca de contas, atualização de visitas, presença, decisões de reagendamento e retirada com preservação do histórico. [Relatório e evidências](relatorio-qualidade-release2.md#rodada-em-android-físico-de-08122026)
- O job mobile executou instalação pelo lockfile, lint, TypeScript e Jest e publicou o artefato no push de `1c5f137`. A execução no PR com o reteste em Android físico permanece pendente. [GitHub Actions](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/47965603829)
- O [relatório de qualidade](relatorio-qualidade-release2.md) registra o alcance técnico por task. A atualização dos estados no Azure, o burndown e a demonstração da Sprint 4 dependem de registros da equipe.

## 9. Identificação da versão, tag, GitHub Release e critérios de fechamento

A proposta solicita a tag **`release2`** e uma GitHub Release associada. O painel RF21 foi validado localmente na R21; o fechamento formal depende da CI do commit definitivo e do aceite da equipe. [Relatório final de qualidade](relatorio-qualidade-release2.md#parecer)

Na conclusão da Release 2:

1. Validar que PBIs/Tasks tenham estado final coerente e que pendências estejam explicitadas.
2. Atualizar aqui os indicadores, as Tasks, o burndown e os resultados efetivos da Sprint 4.
3. Incorporar capturas de sucesso e validação das telas web e mobile integradas.
4. Reexecutar CI, testes de integração, E2E e medir a cobertura no commit final.
5. Abrir e aprovar PR de documentação; integrar a `main`.
6. Criar tag `release2` **somente no commit aprovado**, observando as regras de versionamento do time.
7. Publicar GitHub Release vinculada à tag, com o resumo e link `releases/release2/README.md`.
8. Conferir a documentação e a funcionalidade disponíveis na versão etiquetada, sem confundir código posterior com histórico da entrega.

## 10. Referências e rastreabilidade

- [README principal](../../README.md).
- [Release 1 — histórico e formato de entrega](../release1/README.md).
- [Histórico de QA por sprint](../../docs/qa/README.md).
- [QA RF12 — #3842](../../docs/qa/sprint3-task3842-rf12/README.md).
- [QA RF13 — #3868](../../docs/qa/sprint3-task3868-rf13/README.md).
- [QA RF14](../../docs/qa/pbi22-rf14/README.md).
- [QA RF15 — falha original](../../docs/qa/pbi23-rf15/README.md) e [regressão final](../../docs/qa/pbi27-task3871-regressao/README.md).
- [QA RF16 — #3855](../../docs/qa/pbi24-task3855-rf16/README.md).
- [E2E web — #3870](../../docs/qa/pbi27-task3870-e2e/README.md).
- [Pendências da Sprint 2 solucionadas na Sprint 3](../../docs/qa/sprint2-pendencias-2026-11-12/README.md).
- [GitHub Actions — pipeline vigente](../../.github/workflows/ci.yml).
- [Roteiro de demonstração da Sprint 3](ROTEIRO_DEMONSTRACAO_SPRINT3.md).

**Princípio de rastreabilidade:** relatórios anteriores permanecem no repositório mesmo quando documentam falhas depois corrigidas. O presente README separa estado atual, resultado histórico e trabalho futuro para não atribuir aprovações indevidas à versão da release.

## 11. Validação integrada — Task #4208

A [validação integrada da Release 2](validacao-integrada.md) consolida as evidências da rodada QA de 10/12/2026, os fluxos entre backend, PostgreSQL, web e mobile, os impedimentos registrados e as condições de aceite. O [relatório QA R21](../../docs/qa/r2-final/README.md) registra a validação local do painel RF21 e os resultados mais recentes de testes e cobertura. Os resultados históricos deste README são preservados. A CI do commit final e o aceite formal ainda precisam ser confirmados.

## 12. Consolidação da Sprint 4 — Task #4206

Os recortes da Sprint 3 e os resultados de 07–08/12 acima são históricos. O estado técnico mais recente disponível é o QA R21 de 10/12/2026, sobre a base `5e6dcf3` com alterações locais.

| RF | Escopo consolidado |
|---|---|
| RF12 | Agendamento individual de visitas |
| RF13 | Situação e histórico de visitas |
| RF14 | Registro de resultados fictícios |
| RF15 | Histórico de visitas e avaliações |
| RF16 | Retirada do participante |
| RF17 | Consulta de estudos no mobile |
| RF18 | Consulta de visitas no mobile |
| RF19 | Confirmação e reagendamento |
| RF20 | Solicitação e processamento de retirada voluntária |
| RF21 | Painel de acompanhamento |
| RF22 | Relatório de recrutamento e acompanhamento |

Os resultados técnicos não equivalem ao aceite formal de todos os PBIs. Consulte [evidências](evidencias-sprint4.md), [diagramas](diagramas/README.md), [limitações e continuidade](limitacoes-conhecidas.md) e [registro gerencial](sprint4.md).

### Resultados finais disponíveis

| Indicador | Resultado registrado |
|---|---|
| Backend (Surefire + Failsafe) | 536 + 7 = 543 aprovados |
| Web (Vitest + Node) | 464 + 67 = 531 aprovados |
| Mobile Jest | 98 aprovados, 14 suítes |
| E2E web | 14 aprovados, 1 ignorado (Android, aprovado separadamente) |
| Android físico | 4 cenários distintos aprovados |
| JaCoCo geral (linhas) | 1.312/1.362 — 96,33% |
| Serviços (linhas) | 814/856 — 95,09%; 22 serviços acima de 80% |
| CI da base PR #93 | 5/5 jobs; não comprova o commit final |

Fonte: [QA R21](../../docs/qa/r2-final/README.md). A CI do SHA definitivo, o burndown, as contribuições completas, o aceite e a publicação ainda precisam ser confirmados. Instruções de execução: [README principal](../../README.md).

## Gestão e encerramento da Release 2 — Task #4209

Os registros de encerramento da Sprint 4 estão disponíveis nos seguintes documentos:

- [Sprint Review](sprint-review-sprint4.md)
- [Retrospectiva](retrospectiva-sprint4.md)
- [Documentação gerencial](sprint4.md)

A publicação oficial será realizada após a integração das alterações na main, a validação da CI e a aprovação da equipe.

Tag prevista: `release2`.

Situação da publicação: Pendente.