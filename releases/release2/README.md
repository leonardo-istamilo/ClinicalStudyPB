# Release 2 — ClinicalStudyPB | Acompanhamento e mobile

A Release 2 amplia o recrutamento da [Release 1](../release1/README.md) com visita individual, avaliação fictícia, histórico e retirada, integra o app do participante e entrega painel e relatório. Abrange **Sprint 3 (10–23/11/2026)** e **Sprint 4 (24/11–07/12/2026 no plano acadêmico)**. Os prints gerenciais da Sprint 4 e a rodada final R21 são de **10/12/2026**. A aplicação usa dados fictícios para fins acadêmicos.

| Registro | Situação verificável |
|---|---|
| Código integrado | Base `df52bae6b42b27e9742dbd874fc87e3554865bc4`, com correções funcionais do PR #93, QA do PR #94 e PRs documentais #95/#96/#97. |
| Validação técnica | R21 sobre `5e6dcf3`, com as alterações da rodada integradas pelo PR #94. [QA R21](../../docs/qa/r2-final/README.md) |
| Estado gerencial | As 9 PBIs e 34 Tasks visíveis da Sprint 4 estão Done no recorte de 10/12. [Backlog e prints](#backlog-da-sprint-4) |
| Encerramento | Avaliação técnica satisfatória. CI do commit definitivo e aceite final da equipe pendentes. [Parecer técnico final](#parecer-técnico-final) |

## Requisitos e funcionalidades entregues

RF01–RF11 foram preservados. A [matriz geral](../../README.md#2-funcionalidades) aponta comportamento, interface e evidências de RF01–RF22. “Implementado” indica o estado técnico. Os resultados de QA delimitam os cenários exercitados.

| RF | Comportamento e interface | Situação final e evidência |
|---|---|---|
| RF12 | Coordenador agenda visita prevista para inclusão ativa (web/API). | Implementado. [Sucesso](../../docs/qa/sprint3-task3842-rf12/capturas/06-agendamento-sucesso.png) · [Conflito](../../docs/qa/sprint3-task3842-rf12/capturas/08-agendamento-duplicado.png) |
| RF13 | Coordenador registra realização, ausência ou cancelamento, com auditoria (web/API). | Implementado. [Realizada](../../docs/qa/sprint3-task3868-rf13/capturas/05-rf13-realizacao-sucesso.png) · [Transição recusada](../../docs/qa/sprint3-task3868-rf13/capturas/12-rf13-transicoes-invalidas.png) |
| RF14 | Pesquisador registra resultado fictício de atividade em visita realizada (web/API). | Implementado. [QA R10](../../docs/qa/pbi22-rf14/README.md) · [Sucesso](evidencias/revisao/rf14-sucesso.png) · [Validação](evidencias/revisao/rf14-validacao.png) |
| RF15 | Pesquisador ou coordenador autorizado consulta visitas e avaliações com filtros (web/API). | Implementado após correção do acesso por estudo. [Falha inicial](../../docs/qa/pbi23-rf15/README.md) · [Regressão](../../docs/qa/pbi27-task3871-regressao/README.md) · [Histórico filtrado](evidencias/revisao/rf15-historico.png) |
| RF16 | Coordenador retira inclusão, preserva histórico e cancela visitas agendadas (web/API). | Implementado. [Persistência](../../docs/qa/pbi24-task3855-rf16/capturas/retirada-persistida.png) · [Duplicidade](../../docs/qa/pbi24-task3855-rf16/capturas/duplicidade-409.png) |
| RF17 | Participante consulta seus estudos (mobile/API). Coordenador vincula a inclusão via API. | Implementado na Sprint 4. [Galaxy A54](../../docs/qa/r2-final/android/p01/capturas/01-meus-estudos.png) · [Vínculo](../../README.md#5-demonstração-reproduzível) |
| RF18 | Participante consulta próximas visitas e histórico (mobile/API). | Implementado na Sprint 4. [Histórico](../../docs/qa/r2-final/android/p08/capturas/02-visita-no-historico.png) · [Perfil negado](../../docs/qa/r2-final/android/p08/capturas/03-perfil-profissional-negado.png) |
| RF19 | Participante confirma ou pede nova data. Coordenador decide na agenda (mobile e web/API). | Implementado. [Presença](../../docs/qa/r2-final/android/p01/capturas/03-presenca-confirmada.png) · [Decisões web](evidencias/sprint4/rf19-decisoes-web.png) · [Regressão PR #88](../../docs/qa/pr88/comentario-pr-88.md) |
| RF20 | Participante pede retirada e acompanha a decisão. Coordenador decide na web. | Implementado. [Rejeição/reenvio](../../docs/qa/r2-final/android/p10/capturas/01-rejeitada-com-reenvio.png) · [Efetivação](../../docs/qa/r2-final/android/p09/capturas/01-retirada-efetivada.png) |
| RF21 | Administrador ou profissional autorizado consulta indicadores do estudo (web/API). | Implementado. [R21](../../docs/qa/r2-final/e2e-web.xml) · [Com dados](evidencias/revisao/rf21-dados.png) · [Vazio](evidencias/revisao/rf21-vazio.png) |
| RF22 | Administrador ou profissional autorizado consulta e imprime relatório por estudo (web/API). | Implementado. [Interface](evidencias/revisao/rf22-relatorio.png) · [Impressão com dados](evidencias/sprint4/rf22-impressao-com-dados.pdf) · [Impressão vazia](evidencias/sprint4/rf22-impressao-vazio.pdf) |

A Sprint 3 encerrou RF17/RF18 com backend entregue e aplicativo demonstrativo. A Sprint 4 concluiu a integração e RF19–RF22. No recorte técnico final, nenhum RF12–RF22 ficou parcial ou sem implementação. As limitações de plataforma e aceite constam [abaixo](#problemas-conhecidos-e-pendências).

![Painel RF21 com dados da API na validação complementar](evidencias/revisao/rf21-dados.png)

[Validação de estados na web](../../docs/qa/sprint3-task3868-rf13/capturas/12-rf13-transicoes-invalidas.png) · [Presença no app](../../docs/qa/r2-final/android/p01/capturas/03-presenca-confirmada.png) · [Acesso negado no app](../../docs/qa/r2-final/android/p08/capturas/03-perfil-profissional-negado.png) · [Índice de capturas](evidencias-sprint4.md)

## Arquitetura e stack

Monorepo com web React/TypeScript/Vite, mobile React Native/Expo e API Java 21/Spring Boot 3.3.5. Spring Security valida JWT e perfis. A autorização também considera vínculo profissional e titularidade da inclusão. PostgreSQL guarda os registros com JPA/JDBC e Flyway. V14–V19 acrescentaram agendamentos, resultados, histórico, vínculo da inclusão, retirada e equipe. V20–V22 acrescentaram pedidos de retirada, confirmações/reagendamentos e preservação do histórico de pedidos com unicidade parcial para pendências. Mobile usa API real e SecureStore no nativo, com `sessionStorage` no Expo Web. [Diagramas](diagramas/README.md) · [Migrações](../../backend/README.md#persistência-e-migrações) · [Versões](../../README.md#3-stack-e-pré-requisitos)

## Testes e cobertura da versão

| Validação R21 | Resultado registrado |
|---|---|
| Backend | 543 aprovados, 536 Surefire e 7 Failsafe, sem falhas ou ignorados. |
| Web | 531 aprovados, 464 Vitest e 67 Node. |
| Mobile | 98 Jest em 14 suítes. |
| Ponta a ponta web | 14 aprovados, zero falhas, um caso Android ignorado aqui e aprovado em separado. |
| Android físico | Quatro cenários distintos aprovados, 24 verificações com capturas. |
| Cobertura de linhas | JaCoCo **96,33%** (1.312/1.362), serviços **95,09%** (814/856), todos os **22 serviços** acima de **80%**. |
| CI histórica | 5/5 no merge do PR #93 (`5e6dcf3`). A CI de `df52bae` não pôde ser consultada. |

R21 usou Windows, Java 21, Node 26.13.0, npm 11.20.0, PostgreSQL 18 isolado, Chromium/Playwright e Galaxy A54/Android 16. A CI usa Node 24 e PostgreSQL 16. Os totais excluem retestes duplicados. [R21 e reprodução](../../docs/qa/r2-final/README.md) · [JaCoCo CSV](../../docs/qa/r2-final/jacoco.csv) · [Relatório de qualidade](relatorio-qualidade-release2.md) · [Validação complementar no SHA-base](evidencias/revisao/README.md)

## Problemas conhecidos e pendências

- Android foi exercitado com Expo Go. APK assinado e validação equivalente em iOS seguem fora do escopo comprovado.
- R21 registrou **11 alertas web** (2 altos, 9 moderados) e **33 mobile** (2 altos, 31 moderados), sem críticos. O QA contextualiza os altos em SSR da web e na cadeia Expo CLI/Zod. [Risco residual](../../docs/qa/r2-final/README.md#dependências-e-risco-residual)
- Na web, F5 exige login porque o JWT fica em memória. Vínculo RF17 é feito via API. [Demonstração](../../README.md#5-demonstração-reproduzível)
- Na validação complementar, o RF13 permitiu registrar como realizada uma visita com horário futuro. Uma eventual restrição temporal fica para avaliação na manutenção evolutiva, pois a especificação oficial não a estabelece explicitamente. [Validação complementar](evidencias/revisao/README.md#passos-e-resultados)
- Para regressões futuras, use banco QA separado e apenas fixtures fictícias. Conclua builds antes dos E2E. Ao alterar regras, revalide V22, concorrência, autorização por vínculo, ocupação e paginação. [R21](../../docs/qa/r2-final/README.md)
- Aceite humano e CI do SHA definitivo precisam de registro. A [Release 3](../release3/README.md) guarda a estrutura de handoff.

## Processo de desenvolvimento

### Sprint 3 — 10 a 23/11/2026

As subseções da Sprint 3 preservam o estado registrado no fechamento de 23/11, incluindo as pendências que passaram para a Sprint 4.

#### 6.1. Planejamento, período e responsáveis

**Período:** 10 a 23 de novembro de 2026. **Review prevista:** 24/11/2026, após o encerramento da sprint, conforme informação do PO.

| Integrante | Responsabilidade principal na Sprint 3 | Contribuições registradas no Azure |
|---|---|---|
| **Raiff Telecio** | Gerente/PO, modelagem backend pontual e QA | Modelagem de agendamento #3838, resultados #3843; QA #3842 e #3868; gestão #3872, #3873 e #3874. |
| **Alissom Rodrigues** | Backend e persistência | APIs/agendamentos, situações, resultados, histórico, retirada, vínculo de participante e endpoints do portal (#3839, #3860, #3844, #3848, #3852, #3856, #3857, #3862). |
| **Antonio Lins** | Interface web de agendamentos, situações e retirada | #3840, #3841, #3863, #3867, #3853 e #3854. |
| **João Gabriel Caetano** | Interface web de resultados e histórico | #3845, #3846, #3849 e #3850. |
| **Leonardo Ferreira** | QA, E2E, regressão, suporte DevOps | #3847, #3851, #3855, #3870, #3871 e pendências anteriores #3602, #3640, #3705; QA/CI mobile aguardam integração. |
| **Joaquim Laureano** | Desenvolvimento mobile | Tasks de autenticação, integração e testes mobile remanejadas para a Sprint 4; telas demonstrativas existentes permanecem no repositório. |

#### 6.2. Resultado do backlog em 23/11/2026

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


##### PBI #3830 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3838 | Modelar agendamento por participante e criar migration Flyway | Raiff | Done |
| #3839 | Implementar endpoints REST de agendamento e consulta | Alissom | Done |
| #3840 | Criar interface web de agendamento de visitas | Antonio | Done |
| #3841 | Integrar agendamentos web à API | Antonio | Done |
| #3842 | Testar agendamentos, conflitos e permissões | Raiff | Done |

##### PBI #3831 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3860 | Implementar estados e regras de transição das visitas | Alissom | Done |
| #3863 | Criar ações web de realização, ausência e cancelamento | Antonio | Done |
| #3867 | Integrar alteração de situação das visitas à API | Antonio | Done |
| #3868 | Testar transições e permissões das visitas | Raiff | Done |

##### PBI #3832 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3843 | Modelar resultados de avaliações e criar migration Flyway | Raiff | Done |
| #3844 | Implementar endpoints REST de resultados das avaliações | Alissom | Done |
| #3845 | Criar formulário web de resultados fictícios | João Gabriel | Done |
| #3846 | Integrar formulário de resultados à API | João Gabriel | Done |
| #3847 | Testar registro e persistência dos resultados | Leonardo | Done |

##### PBI #3833 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3848 | Implementar endpoint de histórico por participante | Alissom | Done |
| #3849 | Criar tela web de histórico de visitas e avaliações | João Gabriel | Done |
| #3850 | Integrar histórico web à API e implementar filtros | João Gabriel | Done |
| #3851 | Testar histórico, ordenação e permissões | Leonardo | Done |

##### PBI #3834 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3852 | Implementar retirada e regras de persistência no backend | Alissom | Done |
| #3853 | Criar ação web de retirada com confirmação | Antonio | Done |
| #3854 | Integrar retirada à API e atualizar interfaces | Antonio | Done |
| #3855 | Testar retirada e preservação do histórico | Leonardo | Done |

##### PBI #3835 — Tasks e responsáveis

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

##### PBI #3836 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3862 | Implementar endpoint de próximas visitas e histórico | Alissom | Done |
| #3864 | Integrar tela Minhas Visitas mobile à API | Joaquim | To Do |
| #3865 | Criar testes da tela de visitas mobile | Joaquim | To Do |
| #3866 | Validar fluxo mobile em emulador ou dispositivo | Leonardo | To Do |

##### PBI #3837 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3869 | Integrar verificações mobile ao GitHub Actions | Leonardo | To Do |
| #3870 | Automatizar fluxo E2E web de acompanhamento | Leonardo | Done |
| #3871 | Executar regressão e revisar permissões | Leonardo | Done |
| #3872 | Organizar backlog, responsáveis e capacidade | Raiff | Done |
| #3873 | Acompanhar burndown, impedimentos e PRs | Raiff | Done |
| #3874 | Conduzir Sprint Review e retrospectiva | Raiff | Done |

##### PBI #3930 — Tasks e responsáveis

| Task | Entrega | Responsável | Estado no Azure |
|---|---|---|---|
| #3705 | Validar telas Meus Estudos e Minhas Visitas no emulador | Leonardo | Done |
| #3602 | Verificar testes de API e componentes de visitas previstas | Leonardo | Done |
| #3640 | Criar teste de integração de limite e concorrência | Leonardo | Done |

</details>

**Nota sobre a Task #3874:** o Azure registra o cartão como **Done**. Este README documenta o resultado técnico e os indicadores de gestão, sem afirmar que a Review ou a retrospectiva já ocorreu em 23/11/2026. Não foi incluída ata nem feedback de reunião, seguindo o padrão documental adotado pela equipe.

##### Evidências do estado do Azure

![PBI 20 a PBI 23 e Tasks da Sprint 3](imagens/azure-sprint3-parte1.webp)

![PBI 24 a PBI 27 e Tasks](imagens/azure-sprint3-parte2.webp)

![PBI 27 e PBI de pendências QA #3930](imagens/azure-sprint3-parte3.webp)

As capturas do backlog foram fornecidas pelo PO e mostram a distribuição final por estado. O gráfico de burndown original encontra-se na seção seguinte.

#### 6.3. Burndown — gráfico e análise do planejado × realizado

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

#### 6.4. Demonstração dos resultados da Sprint 3

A apresentação prevista para **24/11/2026** tem como foco o sistema funcionando com dados fictícios e autenticação real: agendamentos (RF12), atualização das situações das visitas (RF13), resultados fictícios (RF14), histórico (RF15) e retirada (RF16). O fechamento mostra o Azure e a separação entre o que foi entregue e o que segue para a Sprint 4. Consulte o [relatório técnico da Sprint 3](relatorio-qualidade-release-2-sprint-3.md) e a [demonstração reproduzível atual](../../README.md#5-demonstração-reproduzível). O roteiro histórico citado não foi localizado nos insumos ou no Git.

No recorte da Sprint 3, as telas do aplicativo mobile usavam dados e sessão simulados.

#### 6.5. Melhorias de planejamento e continuidade

Com base nos impedimentos e nas dependências documentadas, ficam identificadas as seguintes **providências propostas para a Sprint 4**, sem atribuí-las a decisões de uma reunião que não foi documentada:

| Providência de acompanhamento | Responsáveis envolvidos | Evidência/critério de execução |
|---|---|---|
| Revisar capacidade e a iteração das 11 Tasks To Do | Gerente/PO e equipe | Conferir o campo `Iteration` e o backlog Sprint 4 no Azure |
| Concluir a autenticação e as integrações mobile com endpoints existentes | Joaquim e backend | PRs e testes reais do aplicativo |
| Executar QA em emulador/dispositivo após a integração | Leonardo | Evidências de uso com API, isolamento e permissões |
| Integrar verificações mobile ao CI depois de estabilizar o cliente | Leonardo | Pipeline GitHub Actions e execução aprovada |

#### Impedimentos, riscos, correções e continuidade da Sprint 3

#### 7.1. Impedimento de capacidade mobile

Conforme relato do gerente, Joaquim viajou e não pôde completar as Tasks mobile na Sprint 3. Isso impactou também as atividades dependentes de Leonardo (testes do isolamento das consultas do participante, validação em emulador/dispositivo e CI mobile). As tarefas foram rastreadas no Azure e levadas ao planejamento da Sprint 4.

#### 7.2. Falha de autorização RF15 — corrigida antes do fechamento técnico

O teste original da RF15 encontrou consulta indevida a históricos por usuários profissionais sem vínculo com o estudo (HTTP 200). A correção exigiu autorização adicional por associação ao estudo, com migration V19, tela **Equipe** e testes reais de regressão. A última rodada documentada [R15](../../docs/qa/pbi27-task3871-regressao/README.md) aprovou os cenários de acesso antes reprovados (HTTP 403), sem falhas.

**Implicação operacional:** responsáveis/administradores devem configurar a equipe dos estudos existentes depois da V19; não ocorre vinculação automática de coordenadores. Para uma demonstração, vincular o coordenador ao estudo antes de tentar agendar visitas, avaliar candidatos ou registrar retirada.

#### 7.3. Pendências e pontos de atenção no recorte da Sprint 3

1. Integração mobile não concluída: autenticação real, URL da API, armazenamento seguro de token, consumo de `Meus Estudos` e `Minhas Visitas`, testes e validação no dispositivo.
2. O burndown foi anexado e analisado; sua variação de escopo (-93) recomenda conferir o histórico de alterações da iteração caso a equipe deseje separar execução de replanejamento.
3. Falta uma captura de uso real de sucesso/validação dedicada para RF14 e RF15 no documento da release; os relatórios automatizados já estão linkados.
4. A tag `release2` e a GitHub Release ainda não foram verificadas/publicadas e não devem ser presumidas.
5. O registro de QA é relativo às execuções e ambientes indicados; para a tag final, reexecutar a suíte/pipeline e anexar resultados vinculados ao commit da release.


#### Revisão técnica da Sprint 3

RF12–RF16 estavam concluídos em web/API. R15 aprovou 500 Surefire + 5 Failsafe, 359 Vitest + 67 Node, oito E2E web e o gate JaCoCo. RF14 teve 42 testes backend e 16 web no R10, com respostas simuladas no teste web. R11 preserva a reprovação inicial de autorização RF15, corrigida e revalidada em R15. Mobile tinha 23 testes de componentes e 13 verificações Android com mocks. O recorte registra a passagem no gate, sem percentual consolidado para todas as linhas de negócio. [Relatório da Sprint 3](relatorio-qualidade-release-2-sprint-3.md) · [QA R07–R15](../../docs/qa/README.md#registro-das-rodadas-e-fontes)

### Sprint 4 — integração, acompanhamento e entrega

A Sprint 4 teve como objetivo concluir as 11 Tasks remanejadas de RF17/RF18/CI, implementar RF19–RF22, validar a integração e documentar a entrega. Os PRs [#95](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/95) (Task #4208), [#96](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/96) (Task #4206) e [#97](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/97) mantêm a rastreabilidade documental.

#### Equipe e contribuições

| Integrante | Papel na Sprint 4 | Tasks visíveis e contribuições |
|---|---|---|
| Antonio Lins | Gerente | 5 Tasks de planejamento, acompanhamento, integração, documentação e encerramento. Também é o responsável pelas PBIs. |
| Alissom Rodrigues | Backend | 4 Tasks de persistência, endpoints e regras de RF19–RF22. |
| Raiff Telecio | Web | 2 Tasks de gestão de reagendamento e retirada. Também corrigiu vagas, retiradas e paginação no [PR #93](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/93). |
| João Gabriel Caetano de Aquino Silva | Web | 4 Tasks de painel, relatório e suas integrações. Aparece como “João Caetano” no Azure. |
| Joaquim Laureano | Mobile | 10 Tasks de login/sessão, estudos e visitas, presença/reagendamento e solicitação de retirada. |
| Leonardo Ferreira | QA/DevOps | 9 Tasks de validação, CI, E2E, regressão e cobertura. Registrou a rodada [R21](../../docs/qa/r2-final/README.md). |

As quantidades contam cartões visíveis por atribuição. Testes, documentação e revisão foram compartilhados nas Tasks e PRs da equipe.

#### Backlog da Sprint 4

Em 10/12/2026, **9 PBIs Done (9/9)** e **34 Tasks Done (34/34, zero pendentes nos itens exibidos)**. As 11 Tasks dos PBIs #3835, #3836 e #3837 aparecem pelo mesmo ID como To Do no recorte da Sprint 3. As outras 23 são os cartões novos do recorte da Sprint 4. Para contar tarefas únicas, considere cada ID remanejado uma vez.

| PBI | ID | Item visível ou resumo do título truncado | Tasks | Estado |
|---|---|---|---:|---|
| 25 | 3835 | RF17 — Consultar estudos do participante no aplicativo | 7 | Done |
| 26 | 3836 | RF18 — Exibir próximas visitas e histórico no aplicativo | 3 | Done |
| 27 | 3837 | Qualidade, integração contínua e gestão da Sprint | 1 | Done |
| 28 | 4180 | RF19 — Confirmar presença e solicitar reagendamento | 4 | Done |
| 29 | 4183 | RF20 — Solicitar retirada voluntária do estudo | 4 | Done |
| 30 | 4184 | RF21 — Exibir painel de acompanhamento dos estudos | 4 | Done |
| 31 | 4185 | RF22 — Gerar relatório de recrutamento e acompanhamento | 4 | Done |
| 32 | 4186 | Integração completa e qualidade da Release 2 | 3 | Done |
| 33 | 4187 | Gestão da Sprint 4 e entrega da Release 2 | 4 | Done |

<details>
<summary><strong>34 Tasks por PBI, com títulos visíveis ou resumos de títulos truncados</strong></summary>

| PBI | Task | Título ou resumo | Responsável | Estado |
|---|---|---|---|---|
| 25 | #3694 | Definir contrato de login mobile e configurar URL da API | Joaquim | Done |
| 25 | #3695 | Criar cliente HTTP e serviço de autenticação do app | Joaquim | Done |
| 25 | #3697 | Guardar token com segurança e proteger rotas do participante | Joaquim | Done |
| 25 | #3698 | Atualizar e ampliar os testes do mobile para o login real | Joaquim | Done |
| 25 | #3858 | Integrar tela Meus Estudos mobile à API | Joaquim | Done |
| 25 | #3859 | Criar testes da integração mobile de estudos | Joaquim | Done |
| 25 | #3861 | Testar isolamento dos estudos e permissões | Leonardo | Done |
| 26 | #3864 | Integrar tela Minhas Visitas mobile à API | Joaquim | Done |
| 26 | #3865 | Criar testes da tela de visitas mobile | Joaquim | Done |
| 26 | #3866 | Validar fluxo mobile em emulador ou dispositivo | Leonardo | Done |
| 27 | #3869 | Integrar verificações mobile ao GitHub Actions | Leonardo | Done |
| 28 | #4181 | Implementar persistência, regras e endpoints de RF19 | Alissom | Done |
| 28 | #4182 | Implementar e integrar gerenciamento web de solicitações de reagendamento | Raiff | Done |
| 28 | #4188 | Implementar confirmação de presença e solicitação de reagendamento | Joaquim | Done |
| 28 | #4189 | Validar confirmação de presença e reagendamento | Leonardo | Done |
| 29 | #4190 | Implementar persistência e endpoints de solicitação de retirada | Alissom | Done |
| 29 | #4194 | Implementar e integrar gerenciamento web de solicitações de retirada | Raiff | Done |
| 29 | #4196 | Implementar solicitação de retirada voluntária no app | Joaquim | Done |
| 29 | #4199 | Validar solicitação de retirada e preservação do histórico | Leonardo | Done |
| 30 | #4191 | Implementar endpoint de indicadores de acompanhamento | Alissom | Done |
| 30 | #4192 | Criar interface web do painel de acompanhamento | João Gabriel | Done |
| 30 | #4193 | Integrar painel de acompanhamento à API | João Gabriel | Done |
| 30 | #4195 | Testar indicadores, filtros e permissões do painel | Leonardo | Done |
| 31 | #4197 | Implementar endpoint de relatório de recrutamento | Alissom | Done |
| 31 | #4198 | Criar interface web de geração e visualização do relatório | João Gabriel | Done |
| 31 | #4200 | Integrar geração de relatórios à API | João Gabriel | Done |
| 31 | #4201 | Validar geração, consistência e permissões dos relatórios | Leonardo | Done |
| 32 | #4202 | Automatizar fluxo E2E mobile com backend real | Leonardo | Done |
| 32 | #4204 | Executar regressão integrada e validar cobertura | Leonardo | Done |
| 32 | #4208 | Validar ambiente integrado e apoiar correções | Antonio | Done |
| 33 | #4203 | Organizar backlog, responsáveis e capacidade | Antonio | Done |
| 33 | #4205 | Acompanhar burndown, impedimentos e PRs | Antonio | Done |
| 33 | #4206 | Consolidar documentação técnica e evidências | Antonio | Done |
| 33 | #4209 | Conduzir Sprint Review, retrospectiva e publicação | Antonio | Done |

</details>

![Azure Sprint 4: PBIs 33, 32 e 31 e suas Tasks](imagens/azure-sprint4-parte1.webp)

![Azure Sprint 4: PBIs 30, 29 e 28 e suas Tasks](imagens/azure-sprint4-parte2.webp)

![Azure Sprint 4: PBIs 25, 26 e 27 e suas Tasks](imagens/azure-sprint4-parte3.webp)

O [registro gerencial original](sprint4.md) usava uma captura filtrada por Antonio. As imagens acima documentam o recorte completo fornecido para a conferência em 10/12. [Azure DevOps](https://dev.azure.com/engsw2/TEAM6/_sprints)

#### Burndown da Sprint 4

![Burndown Trend da Sprint 4 no Azure DevOps](imagens/burndown-sprint4.webp)

| Indicador | Valor observado |
|---|---:|
| Período planejado na proposta | 24/11–07/12/2026 |
| Período mostrado no Azure | 24/11–10/12/2026 |
| Remaining Work inicial | aproximadamente 48,5 |
| Remaining Work final | 0 |
| Average burndown | 3 |
| Items not estimated | 0 |
| Total Scope Increase | −48,5 |
| Completed | 0% |

A curva de trabalho restante cai progressivamente, com trechos estáveis, até zero em 10/12. O gráfico também mostra redução líquida de escopo e `Completed 0%`. Sem a configuração e o histórico do Azure, a unidade, as causas da variação e o motivo da diferença de datas ficam indeterminados. A proporção de 100% vem do backlog, com **34/34 Tasks visíveis em Done**.

#### Revisão e retrospectiva da Sprint 4

**Avaliação técnica da Sprint Review.** A Sprint 4 alcançou os objetivos funcionais da Release 2 e concluiu as 9 PBIs e 34 Tasks do recorte do Azure DevOps. A entrega integrou backend, web, mobile e PostgreSQL, com RF17–RF20 no aplicativo, agenda e decisões na web, painel RF21 e relatório RF22. As execuções de QA validaram o ambiente integrado com testes automatizados, E2E e cenários em dispositivo Android físico. As suítes finais aprovadas registraram zero falhas. [Backlog](#backlog-da-sprint-4) · [Validação integrada](validacao-integrada.md) · [Roteiro de demonstração](../../README.md#5-demonstração-reproduzível)

**Dificuldades e impedimentos.** A Sprint 4 resolveu as 11 Tasks remanejadas da Sprint 3. A avaliação técnica de fechamento não identificou impedimentos técnicos remanescentes que comprometam a entrega. O histórico de QA registra as seguintes ocorrências e seus tratamentos.

| Ocorrência documentada | Tratamento registrado |
|---|---|
| PR #88: resposta antiga atualizava a agenda após uma busca mais nova. | Identificação da consulta mais recente por estudo e cinco testes de regressão. [Registro](../../docs/qa/pr88/comentario-pr-88.md) |
| PR #89: sessão mantida após 401, retorno à aba com data antiga e pedido omitido no histórico. | R17 revalidou invalidação da sessão, atualização dos dados e exibição da solicitação. [R16/R17](../../docs/qa/README.md#registro-das-rodadas-e-fontes) |
| Android: timeout do AVD, falha de seletor e interrupção transitória de dump 137. | Recuperação do AVD, ajuste do roteiro, reteste físico e tentativas limitadas à falha transitória. [R19/R20](relatorio-qualidade-release2.md) · [R21](../../docs/qa/r2-final/README.md) |
| Vite no Windows, builds concorrentes com E2E e caminhos longos. | `--configLoader runner`, execução sequencial de builds e E2E, encurtamento de caminhos históricos com rastreabilidade. [R21](../../docs/qa/r2-final/README.md) |

**Recomendações da retrospectiva para as próximas etapas**

- Manter a comunicação e o alinhamento entre os integrantes.
- Realizar integrações e validações continuamente.
- Atualizar a documentação durante o desenvolvimento.
- Preservar os testes automatizados e as evidências de qualidade.
- Acompanhar regularmente o progresso das atividades no Azure DevOps.

**Registro gerencial.** O complemento recebido registra a avaliação técnica e as recomendações. Ainda faltam registros de eventual reunião de Review ou retrospectiva, incluindo data, participantes, feedback e decisões da equipe sobre as melhorias.

## Parecer técnico final

A Release 2 apresenta resultados técnicos satisfatórios e está apta ao encerramento. O fechamento fica condicionado à consolidação documental, à aprovação da CI do commit definitivo e ao aceite final da equipe. Os riscos residuais e limites de plataforma seguem registrados. [Problemas conhecidos e pendências](#problemas-conhecidos-e-pendências) · [Validação integrada](validacao-integrada.md)

## Identificação da entrega

A tag prevista é `release2`. Em 10/12, a consulta remota de tags retornou `release1`. Cumpridas as condições de encerramento, a equipe identifica o SHA aprovado com a tag e cria a GitHub Release associada, com resumo e link para este README. A demonstração acadêmica inclui as interfaces web/mobile e os testes com dados fictícios. [Guia principal](../../README.md) · [Release 1](../release1/README.md) · [Handoff Release 3](../release3/README.md)
