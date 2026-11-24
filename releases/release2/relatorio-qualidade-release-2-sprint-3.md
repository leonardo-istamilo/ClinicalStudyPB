# Relatório de qualidade — Release 2 / Sprint 3 — ClinicalStudyPB

## Resumo para a Sprint Review

A Sprint 3 entregou o acompanhamento web/API de **RF12–RF16**: agendamento, realização/ausência/cancelamento, resultados fictícios, histórico e retirada do participante. A versão de fechamento tem evidência de execução integrada: **500 testes backend aprovados com PostgreSQL, mais 5 integrações de concorrência; 359 testes Vitest e 67 testes Node aprovados; 8 cenários E2E aprovados em Chromium/API/PostgreSQL**. 

O principal defeito encontrado na sprint foi a exposição do histórico a profissionais sem vínculo com o estudo, **RF15-QA-01**. As duas reprovações originais foram preservadas; a correção da #3871 e o reteste confirmaram o bloqueio com 403. A retirada foi verificada sem apagar avaliações e auditorias anteriores, inclusive com consulta posterior pela interface.

**RF17 e RF18 permanecem parciais.** Vínculo usuário/participante e endpoints próprios estão implementados e testados no backend. A #3705 demonstra telas nativas funcionando em emulador Android com autenticação e dados simulados; não comprova o fluxo mobile integrado à API. Integração/validação desse fluxo (#3866) e verificações mobile no GitHub Actions (#3869) continuam no planejamento da Sprint 4.

## 1. Identificação, versão e método

| Campo | Registro |
|---|---|
| Projeto / disciplina | ClinicalStudyPB — Engenharia de Software II, UEPB |
| Release / sprint | Release 2 — acompanhamento de participantes / Sprint 3 |
| Período avaliado | **10/11/2026 a 23/11/2026**, America/Sao_Paulo |
| Data desta análise documental | **24/11/2026** |
| Branch local analisada | `main` |
| Commit analisado | **`daceb8f62cbdd8eb857e8364f2e71e728858ebf2`** |
| Referência verificável de fechamento | [PR #84 — documentação de fechamento da Sprint 3](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/84), integrado em 23/11/2026 às 20:57:26 no fuso de São Paulo; `merge_commit_sha` igual ao commit analisado |
| Referência de execução remota | [CI #244, run 45293163231](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/45293163231), evento `push`, `head_sha` igual ao commit analisado; quatro jobs concluídos com sucesso |
| Escopo no Azure Boards | Situações fornecidas pelo solicitante para o encerramento; corroboradas pela documentação local, sem nova auditoria da API do Azure |
| Alterações locais na abertura | Árvore de trabalho limpa; código commitado, sem alterações locais incluídas na avaliação |
| Escopo de alteração desta tarefa | Somente este relatório; sem mudanças em implementação, testes, workflows ou documentos anteriores |

A [documentação da Release 2](../../releases/release2/README.md) identifica explicitamente o fechamento documental da Sprint 3 e a continuidade na Sprint 4. A referência acima é um corte verificável da sprint, **não uma tag de conclusão de toda a release**. Não foi encontrada tag local `release2`; apenas `release1`. Não se atribuem a este período funcionalidades futuras ou alterações posteriores ao commit analisado.

Foram lidos os guias do projeto, [organização e padrões](../../docs/organizacao-e-padroes.md), [histórico de QA](../../docs/qa/README.md), relatórios por tarefa, fontes dos testes, resultados XML/JSON/logs e [workflow vigente](../../.github/workflows/ci.yml). O único `AGENTS.md` localizado está em `mobile/`; não houve alteração de código mobile. O formato de identificação, resultado, evidência e limites segue os relatórios existentes de `docs/qa/`.

**Não houve reexecução de suítes nesta análise.** Foram priorizados os resultados já registrados e a CI do commit exato, como solicitado. A leitura estática foi usada para interpretar o alcance das asserções, não para declarar testes aprovados. Também foram conferidos os totais do JUnit e do JSON Android, os caminhos citados e o histórico Git. Entre a correção técnica `38dde0a` e o corte `daceb8f`, a comparação das fontes backend/web/mobile, testes, dependências pertinentes e workflows não mostrou alterações nesses arquivos; as mudanças de fechamento são documentais.

## 2. Matriz de requisitos, tarefas e evidências

“Done” nesta matriz é o estado registrado no quadro informado. “Executado/aprovado” é uma conclusão distinta, sustentada pela fonte de execução indicada. Os IDs RF14/RF15/RF16 são os já utilizados nos relatórios; não foram criados IDs de casos novos para esta consolidação.

| Requisito / tarefa | Cenários verificados | Situação no quadro | Resultado da verificação | Evidência |
|---|---|---|---|---|
| **RF12 / #3842** | Agendar apenas participantes incluídos; persistência após atualização; duplicidade; data passada; obrigatórios; agendamentos distintos; isolamento e permissões | Done | **Execução registrada:** 11 cenários funcionais aprovados em 18/11. Testes de API/serviço/repositório e web localizados; confirmação posterior nos conjuntos backend e E2E do corte. O relatório específico não informa total agregado de métodos. | [QA RF12](../../docs/qa/sprint3-task3842-rf12/README.md), [persistência](../../docs/qa/sprint3-task3842-rf12/capturas/07-agendamento-persistencia.png), [conflito](../../docs/qa/sprint3-task3842-rf12/capturas/08-agendamento-duplicado.png), [teste API](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/visit/ScheduledVisitApiTest.java) |
| **RF13 / #3868** | AGENDADA → REALIZADA/AUSENTE/CANCELADA; recusa de nova transição final; confirmação; persistência; autoria/auditoria; perfis | Done | **Execução registrada:** 13 cenários funcionais aprovados em 21/11. Três situações exercitadas também pelo E2E no corte. | [QA RF13](../../docs/qa/sprint3-task3868-rf13/README.md), [histórico de transições](../../docs/qa/sprint3-task3868-rf13/capturas/14-rf13-historico-transicoes.png), [teste API](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/visit/ScheduledVisitStatusApiTest.java) |
| **RF14 / #3847** | RF14-01–14: registro pelo pesquisador; obrigatórios/limites; visita realizada; duplicidade e vínculos; persistência e constraints; consulta e permissões | Done | **Executado:** 42 backend e 16 web aprovados na rodada específica de 23/11. Web com `fetch` simulado; HTTP/SQL real comprova persistência. Testes incluídos na regressão final. Não há registro de criação de resultado pela interface no E2E #3870. | [QA RF14](../../docs/qa/pbi22-rf14/README.md), [log backend](../../docs/qa/pbi22-rf14/logs/backend.log), [log web](../../docs/qa/pbi22-rf14/logs/web.log), [teste de persistência](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/visit/VisitEvaluationResultHttpPersistenceTest.java) |
| **RF15 / #3851** | RF15-01–17: histórico por participante, ordenação/desempate, filtros, isolamento, respostas tardias e acesso por perfil/vínculo | Done | **Falha inicial preservada:** 16/18 backend aprovados e 2 falhas do mesmo defeito de autorização; 25 web aprovados. **Reteste posterior aprovado:** #3871 passou a negar os dois perfis externos e rotas alternativas. Não se considera o primeiro resultado como sempre aprovado. | [Falha original](../../docs/qa/pbi23-rf15/README.md), [log reprovado](../../docs/qa/pbi23-rf15/logs/backend.log), [regressão final](../../docs/qa/pbi27-task3871-regressao/README.md), [teste de isolamento](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/visit/ParticipantHistoryHttpIsolationTest.java) |
| **RF16 / #3855** | RF16-01–17: retirada persistida; confirmação; duplicidade; cancelamento de pendentes; bloqueio de novo agendamento; manutenção e consulta de visitas, avaliações e auditorias | Done | **Executado:** 54 backend aprovados na rodada focada, incluindo 9 HTTP/PostgreSQL; dois cenários próprios de retirada aprovados no E2E final. Histórico e avaliações anteriores são consultados depois da retirada e comparados no SQL. | [QA RF16](../../docs/qa/pbi24-task3855-rf16/README.md), [histórico preservado](../../docs/qa/pbi24-task3855-rf16/capturas/historico-preservado.png), [E2E](../../web/e2e/retirada.spec.ts) |
| **RF17 / #3856 e #3857** | Vínculo usuário/participante; `GET /api/me/studies` autenticado; isolamento pela identidade do JWT | Tasks backend Done; PBI aberto | **Backend implementado e com execução conhecida:** suítes de vínculo e portal incluídas na regressão final; HTTP real verifica isolamento entre pessoas. **Mobile integrado não comprovado.** | [Regressão #3871](../../docs/qa/pbi27-task3871-regressao/README.md), [log completo](../../docs/qa/pbi27-task3871-regressao/logs/backend-depois.log), [ParticipantPortalApiTest](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/participant/ParticipantPortalApiTest.java) |
| **RF18 / #3862** | `GET /api/me/visits` do participante; consulta limitada à pessoa do token e a estudos autorizados | Task endpoint Done; PBI aberto | **Backend implementado/testado; app parcial.** O teste HTTP do portal contempla outras pessoas no mesmo estudo e filtro para estudo não autorizado. O código mobile ainda usa listas simuladas de próximas visitas/histórico. | [StudyPermissionsHttpTest](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/study/StudyPermissionsHttpTest.java), [QA final](../../docs/qa/pbi27-task3871-regressao/README.md), [mocks de visitas](../../mobile/src/mocks/visits.ts) |
| **#3870 — E2E web** | Agendamento, situação final, PostgreSQL/auditoria, reload/novo login e consulta pelo pesquisador | Done | **Executado:** 3 cenários distintos; rodada original repetiu cada um duas vezes, gerando 6 aprovações. Na CI do corte, os 3 integram o conjunto final de 8 E2E. | [QA #3870](../../docs/qa/pbi27-task3870-e2e/README.md), [JUnit original](../../docs/qa/pbi27-task3870-e2e/logs/e2e-junit.xml), [fonte](../../web/e2e/acompanhamento.spec.ts) |
| **#3871 — regressão/permissões** | Módulos RF01–RF16, vínculos, concessão/revogação, proibição de escalada e portal próprio RF17/RF18 | Done | **Executado após correção:** 500 backend, 5 integrações, 426 web e 8 E2E aprovados; detalhes e limites nas seções 3–5. | [QA #3871](../../docs/qa/pbi27-task3871-regressao/README.md), [log pós-correção](../../docs/qa/pbi27-task3871-regressao/logs/backend-depois.log), [CI do corte](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/45293163231) |
| **#3705 — telas mobile** | Login demo; Meus Estudos e Minhas Visitas; carregamento/vazio/erro/retry; navegação e saída; comparação visual de ícones | Done | **Executado em emulador nativo:** 13 casos PASS no JSON em 12/11, além da comparação visual documentada. Corrigidos carregamento e ícones. Sessão e dados simulados; não equivale à #3866. | [QA Android](../../docs/qa/sprint2-pendencias-2026-11-12/README.md), [JSON de execução](../../docs/qa/sprint2-pendencias-2026-11-12/android-results.json), [Meus Estudos](../../docs/qa/sprint2-pendencias-2026-11-12/capturas/02-estudos-lista.png), [Minhas Visitas](../../docs/qa/sprint2-pendencias-2026-11-12/capturas/06-visitas-lista.png) |
| **#3602 — visitas previstas RF06** | Leitura/escrita por perfil, anônimo, validações e componentes VisitForm/ActivityForm/VisitCard | Done | **Executado:** 12 casos de `PlannedVisitApiTest` aprovados na rodada, com fatia MVC e serviços simulados; 12 casos novos de componentes descritos. A rodada web completa teve 223 Vitest + 59 Node. Não somar esses subconjuntos ao total final. | [QA das pendências](../../docs/qa/sprint2-pendencias-2026-11-12/README.md), [resultado API](../../docs/qa/sprint2-pendencias-2026-11-12/relatorios/br.edu.uepb.clinicalstudypb.visit.PlannedVisitApiTest.txt), [componentes](../../web/src/features/studies/visits/components/VisitForm.test.tsx) |
| **#3640 — limite/concorrência RF11** | Última vaga com 2/8/16 requisições; mesmo candidato com 8 chamadas; estudo lotado com 8 candidatos | Done | **Executado:** 5 integrações HTTP/JWT/PostgreSQL aprovadas, revalidadas no Failsafe do corte. Experimento sem lock detectou a regressão; lock restaurado na versão final. | [QA e prova negativa](../../docs/qa/sprint2-pendencias-2026-11-12/README.md), [log do experimento](../../docs/qa/sprint2-pendencias-2026-11-12/logs/backend-mutation.log), [fonte IT](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/candidate/ParticipantInclusionConcurrencyIT.java) |

O diretório `sprint2-pendencias-2026-11-12` guarda execuções de **12/11, portanto da Sprint 3**, embora trate de trabalho herdado da Sprint 2. Seus resultados não foram retroativamente atribuídos à sprint anterior.

## 3. O que os testes efetivamente demonstram

### 3.1 Percurso real do E2E #3870

O arquivo [acompanhamento.spec.ts](../../web/e2e/acompanhamento.spec.ts) define três cenários, um para cada situação final. A fixture prepara previamente estudo, profissionais, participante já incluído e visita prevista com dados fictícios no PostgreSQL; não cadastra todo o recrutamento pela interface.

1. O coordenador autentica pela API real e agenda uma visita pelo formulário. O teste espera POST 201, compara IDs, horário e payload, confere a linha da tabela e lê `scheduled_visits` por SQL para confirmar AGENDADA.
2. Pelo diálogo da interface, registra REALIZADA, AUSENTE ou CANCELADA. Verifica PATCH 200, situação exibida e ausência de novas transições finais. No PostgreSQL, confere situação anterior/nova, autor coordenador e data da auditoria.
3. Recarrega a página e autentica novamente, pois o JWT web está em memória. Confirma a mesma situação persistida e salva captura.
4. Abre outro contexto de navegador como pesquisador responsável. Confirma consulta sem botão de agendar ou alterar situação; acessa o histórico pelo participante e verifica uma entrada com visita e situação correspondentes.

**Conclusão desse E2E:** agendamento e atualização de situação atravessam navegador, API e banco, sobrevivem a reload/novo login e podem ser consultados pelo pesquisador com perfil de leitura. Esse arquivo não registra avaliação RF14, não executa retirada e não usa o mobile. As 6 aprovações do JUnit original são **3 casos × 2 repetições**, não seis funcionalidades diferentes.

### 3.2 Regressão #3871 e proteção da API

A regressão cobre usuários/autenticação, estudos, critérios, visitas/atividades previstas, estados do estudo, candidatos, elegibilidade, consentimento e inclusão, além de RF12–RF18 no backend. É composta por testes de domínio/serviço, contratos MVC com mocks, integrações com PostgreSQL e E2E; esses níveis não foram tratados como equivalentes.

As verificações de vínculo usam [StudyPermissionsHttpTest](../../backend/src/test/java/br/edu/uepb/clinicalstudypb/study/StudyPermissionsHttpTest.java), JWT e PostgreSQL reais. O log final registra 12 testes dessa classe e 7 de `ParticipantHistoryHttpIsolationTest`, todos aprovados, já incluídos nos 500. Os contratos MVC que simulam o serviço de vínculo continuam úteis para perfil/validação, mas não são a única prova de autorização.

| Fluxo/permissão | Comportamento exercitado |
|---|---|
| Pesquisador/coordenador externos ao estudo | Estudo ausente da listagem; consulta de histórico e recursos clínicos negada, sem visitas/avaliações; escritas externas não modificam dados |
| Concessão e revogação | Responsável/administrador concedem acesso; coordenador vinculado passa a consultar; revogação nega a próxima requisição mesmo com JWT já emitido |
| Papel e vínculo | Vínculo não transforma coordenador em pesquisador para registrar resultados, nem pesquisador em coordenador para agendar/retirar; pesquisador apenas vinculado não assume metadados/equipe do estudo |
| Administrador | Gerencia usuários/equipe conforme a política; não ganha acesso automático às telas/endpoints clínicos |
| Participante | Não acessa rotas profissionais; no portal próprio, só obtém dados associados à identidade do token, inclusive perante outra pessoa do mesmo estudo |
| Anônimo | APIs protegidas retornam 401 nos casos cobertos; web exige login |

O [E2E de permissões](../../web/e2e/permissoes.spec.ts) possui três casos: negar/conceder/revogar vínculo e dois casos de bloqueio de rotas profissionais, para ADMIN e PARTICIPANTE. Ele confere tanto rotas web quanto respostas diretas da API e ausência de conteúdo exposto; não se limita a esconder botões. ADMIN tem a exceção intencional de acesso à tela de equipe.

### 3.3 Histórico consultável depois da retirada

No [E2E de retirada](../../web/e2e/retirada.spec.ts), a massa inicial contém uma visita REALIZADA com avaliação/observação fictícias e auditoria, além de uma visita AGENDADA. O resultado anterior é preparado por SQL, não digitado pelo formulário RF14 nesse teste.

- O coordenador confirma a retirada pela interface; POST 201 registra data/autor e cancela a pendente com auditoria. Desistir da confirmação, antes disso, mantém `withdrawn_at` nulo.
- Repetir retirada recebe 409; criar/alterar agendamento para o retirado recebe 422. Consultas SQL confirmam que não surgem linhas/auditorias adicionais indevidas.
- Após reload/novo login, a interface mantém “Retirado” e impede novo agendamento.
- Em outro contexto, o pesquisador consulta o participante retirado e abre seu histórico. O teste exige a visita anterior REALIZADA, o **valor exato do resultado**, a observação anterior e a visita cancelada, com duas entradas no histórico.
- Ao final, compara integralmente as linhas de resultado e auditoria anteriores com as fotografias SQL tiradas antes da retirada. A captura [historico-preservado.png](../../docs/qa/pbi24-task3855-rf16/capturas/historico-preservado.png) complementa as asserções.

O segundo cenário RF16 usa duas confirmações abertas em contextos diferentes: depois da primeira gravação, a segunda recebe 409, mostra erro sem falso sucesso e não altera os dados anteriores. Os testes HTTP também abrangem preservação de visitas AUSENTE/CANCELADA e isolamento de outro participante.

### 3.4 Alcance da #3705 e do backend RF17/RF18

O [JSON Android](../../docs/qa/sprint2-pendencias-2026-11-12/android-results.json) contém **13 casos PASS**, início em 12/11/2026 às 14:05:44 UTC e término às 14:06:50 UTC. O [relatório do ambiente](../../docs/qa/sprint2-pendencias-2026-11-12/README.md) identifica Android Emulator 37.2.13.0, AVD `ClinicalStudyPB_QA_API35`, perfil Pixel 5, Android 15/API 35, resolução 1080×2340, densidade 440 dpi, Expo 58.0.16 e Expo Go 58.0.5. Foi aplicativo em emulador nativo, não navegador nem dispositivo físico.

As capturas conferidas mostram títulos/situações de dois estudos fictícios em **Meus Estudos** e seções **Próximas visitas/Histórico de visitas** em **Minhas Visitas**, com nomes, datas, situações e abas. O roteiro automatizado registra carregamento ocultando listas, vazio, erro/retry, troca de abas e saída da conta. A comparação visual dos ícones é uma verificação complementar; não se soma como um 14º caso do JSON.

O código permanece ligado a `mockAuth`, `mockStudies`, `mockUpcomingVisits` e `mockVisitHistory` em [mobile/src](../../mobile/src). Logo, a evidência sustenta usabilidade funcional básica e renderização/estados dessas telas com mocks. Não sustenta login real, armazenamento seguro de token, consulta ao participante autenticado na API, sincronização ou persistência mobile.

Separadamente, a regressão backend registra 7 testes de `IncludedParticipantLinkApiTest`, 11 de `IncludedParticipantLinkServiceTest`, 11 de `ParticipantPortalApiTest` e 10 de `ParticipantPortalServiceTest`, todos aprovados, além do teste HTTP de isolamento do portal. São subconjuntos dos 500, não aprovações adicionais a somar. Backend pronto não encerra os PBIs mobile abertos.

## 4. Resultados e totais conferidos

### 4.1 Execução de fechamento — CI do commit daceb8f

Resultados obtidos dos logs dos jobs, não apenas do indicador verde da execução. A CI rodou em 23/11/2026; a consulta deste relatório ocorreu em 24/11/2026. `—` significa que a fonte não emite aquela métrica; não significa zero. “Bloqueados” não é um contador publicado por essas suítes e não foi inferido do backlog.

| Suíte / execução | Aprovados | Falhas | Erros | Ignorados | Bloqueados | Fonte |
|---|---:|---:|---:|---:|---|---|
| Backend Surefire com todas as flags PostgreSQL habilitadas | **500** | 0 | 0 | 0 | — | [Job PostgreSQL](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/45293163231/job/138106804975) |
| Integrações Failsafe RF11, mesmo job | **5** | 0 | 0 | 0 | — | Mesmo job; conjunto distinto do Surefire |
| Backend padrão, sem opt-in das suítes de banco | **460** | 0 | 0 | **29** | — | [Job backend](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/45293163231/job/138106805210): 489 reportados, dos quais 29 ignorados |
| Web Vitest | **359**, em 62 arquivos | 0 | — | — | — | [Job web](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/45293163231/job/138106805212) |
| Web `node:test` | **67** | 0 | — | 0 | — | Mesmo job; 0 cancelados e 0 todo também informados |
| Web E2E Chromium | **8** | 0 | — | — | — | [Job E2E](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/45293163231/job/138106805355): 8 passed |
| Lint/build web e gates JaCoCo | Aprovados, sem contagem de casos | — | — | — | — | Passos dos jobs web/backend/PostgreSQL |

Os 460 aprovados do backend padrão se sobrepõem aos testes do job PostgreSQL: **não se somam a 500**. As cinco integrações Failsafe são distintas. Vitest e Node são conjuntos diferentes (359 + 67 = **426 web**), mas suas execuções locais e remotas são repetições, não novos casos. O E2E final tem 3 de acompanhamento + 2 de retirada + 3 de permissões. O JUnit local final explicita 8 testes, 0 falhas, 0 erros e 0 ignorados; esses contadores não foram transplantados para campos ausentes do resumo remoto.

### 4.2 Rodadas locais e histórico preservado

| Rodada | Resultado disponível | Interpretação |
|---|---|---|
| #3842, 18/11 | 11 cenários funcionais aprovados | [Relatório/capturas](../../docs/qa/sprint3-task3842-rf12/README.md); sem total agregado de métodos |
| #3868, 21/11 | 13 cenários funcionais aprovados | [Relatório/capturas](../../docs/qa/sprint3-task3868-rf13/README.md); não somar a métodos backend/E2E |
| RF14, 23/11 | 42 backend aprovados, 0 falhas/erros/ignorados; 16 web aprovados | [Logs](../../docs/qa/pbi22-rf14/README.md); subconjuntos revalidados no fechamento |
| RF15 inicial, 23/11 | 18 backend: **16 aprovados, 2 falhas**, 0 erros/ignorados; 25 web aprovados | [Registro original](../../docs/qa/pbi23-rf15/README.md); dois perfis revelam um mesmo defeito |
| #3870 original, 23/11 | 6 execuções E2E aprovadas, 0 falhas/erros/ignorados no XML | [JUnit](../../docs/qa/pbi27-task3870-e2e/logs/e2e-junit.xml): 3 cenários repetidos duas vezes |
| #3855, 23/11 | 54 backend aprovados; 9 HTTP incluídos nesses 54; E2E completo de então com 5 aprovados | [Relatório](../../docs/qa/pbi24-task3855-rf16/README.md); repetição dos 2 casos próprios produziu 4 aprovações, não 4 casos novos |
| #3871 antes da correção | 488 backend: **486 aprovados e 2 falhas**, 0 erros/ignorados | [Log anterior](../../docs/qa/pbi27-task3871-regressao/logs/backend-antes.log); repetição do defeito RF15, não dois bugs novos |
| #3871 depois da correção | 500 backend, 0 falhas/erros/ignorados; 5 Failsafe; 426 web e 8 E2E aprovados | [Backend](../../docs/qa/pbi27-task3871-regressao/logs/backend-depois.log), [web](../../docs/qa/pbi27-task3871-regressao/logs/web-depois.log), [JUnit E2E](../../docs/qa/pbi27-task3871-regressao/logs/e2e-junit.xml) |
| Mobile Jest, 23/11 | **23 aprovados, 4 suítes**; demais contadores não informados no resumo | [Log](../../docs/qa/pbi27-task3871-regressao/logs/mobile-antes.log); componentes com mocks, sem job mobile no corte |
| Android #3705, 12/11 | **13/13 PASS** no JSON | [Resultado](../../docs/qa/sprint2-pendencias-2026-11-12/android-results.json); sem novo teste nativo em 24/11 |

O Maven ampliado da #3855 teve 469 aprovações e 15 ignorados de outras suítes opt-in; não podia encerrar o defeito RF15 porque a flag daquela integração não estava habilitada. A evidência final de isolamento é a rodada #3871/CI com todas as flags habilitadas e zero ignorados. Na rodada herdada #3602, 261 reportados incluíam 3 ignorados: são 258 aprovações, não 261.

**Cobertura:** os logs do commit de fechamento registram `All coverage checks have been met`. O Maven configura um gate JaCoCo por linhas; aprovação desse gate foi confirmada. Não foi validado um percentual de cobertura das linhas de negócio a partir do XML/CSV específico desse commit, portanto **não se publica um percentual neste relatório**, nem se reutiliza o da Release 1 ou de 12/11.

## 5. Git, integrações e CI que sustentam a entrega

| PR / commit da sprint | Relação com a entrega |
|---|---|
| [#67](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/67); `0868db4`, `40e6f5c`, `ae20801` | Pendências #3640, #3602 e #3705: concorrência real, API/componentes de visitas e correções Android |
| [#69](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/69); [#72](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/72) e [#73](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/73) | Backend de agendamento/histórico, integração web RF12 e testes #3842; `70a7c6f` registra o QA RF12 |
| [#74](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/74) e [#76](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/76) | Situação de visitas integrada e QA #3868; `e5cc963` acrescenta a validação de transições/permissões |
| [#75](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/75), [#77](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/77) e [#80](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/80) | Resultados RF14, histórico RF15 e testes das duas funcionalidades; #80 preserva também a reprovação de autorização |
| [#78](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/78); `a04b8e3` | Backend RF16–RF18: retirada, vínculo de usuário e portal próprio do participante |
| [#79](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/79) e [#82](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/82); `34f6888` | Integração web de retirada e QA #3855, preservação de histórico e E2E específico |
| [#81](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/81); `063a75b` | Automação E2E #3870 e publicação de artefatos no workflow |
| [#83](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/83); `38dde0a`, `896b612`, `d68286f` | Correção por vínculo de estudo, regressão #3871 e consolidação do histórico de QA |
| [#84](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/84); `4894f69` → **`daceb8f`** | Documentação de fechamento e corte analisado da Sprint 3 |

Os números/branches de PR foram localizados nas mensagens de merge do Git; o PR #84 e sua associação ao SHA de fechamento também foram conferidos na API GitHub. Os IDs Azure não foram convertidos em URLs presumidas. Não houve merge, publicação ou alteração de estado de tarefa nesta análise.

A [CI #244](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/45293163231) confirma checkout do SHA exato em seus logs. O workflow executa:

- **Web:** `npm ci`, `npm run lint`, `npm test` (Vitest e depois Node), `npm run build`.
- **Backend padrão:** `mvn -B verify`; o `pom.xml` existe, então o passo não foi apenas ignorado pelo teste de presença. As suítes de banco opt-in ficam parcialmente ignoradas nesse job, conforme tabela.
- **PostgreSQL:** serviço PostgreSQL 16 Alpine; `mvn -B -Ppostgres-it verify`, com `RUN_RF12_DB_TESTS`, `RUN_RF14_DB_TESTS`, `RUN_RF15_DB_TESTS` e `RUN_RF16_DB_TESTS` habilitados; publica Surefire/Failsafe.
- **E2E web:** PostgreSQL 16, Java 21, Node conforme `web/.nvmrc`, Chromium; `npm run test:e2e`. O [executor](../../web/e2e/run.mjs) empacota o backend com `-DskipTests`, compila web/tipos E2E e executa Playwright com API/web reais. **O empacotamento não é prova de teste Maven**; a prova está nos jobs separados.

Não existe job mobile nesse workflow. A existência dos scripts Jest/Expo não comprova execução mobile no Actions; #3869 permanece trabalho futuro. O job E2E publica `web-e2e-3870-report` por sete dias; relatórios JaCoCo e de integração são publicados pelos jobs correspondentes. Os links exigem acesso ao repositório privado.

O conector GitHub inicialmente retornou 404 para este repositório. A consulta remota foi concluída pela autenticação Git local, somente para leitura e sem expor credenciais. O primeiro download de logs falhou com HTTP 401 no redirecionamento de artefatos; a consulta foi concluída removendo a autenticação GitHub do pedido ao host de download. Essas ocorrências foram de acesso à evidência, não falhas da aplicação ou de seus testes.

## 6. Defeitos, lacunas e continuidade

### 6.1 Defeitos observados e acompanhamento

| Defeito | Evidência da falha | Correção/reteste e estado sustentado |
|---|---|---|
| **RF15-QA-01 — histórico de estudo sem vínculo** | Dois perfis recebiam 200 com visitas/avaliações de estudo alheio; [log RF15](../../docs/qa/pbi23-rf15/logs/backend.log). Severidade alta no relatório original; tratado como crítico pela regressão. | Corrigido em `38dde0a`, integrado pelo #83 e revalidado mantendo a expectativa de negação. [V19](../../backend/src/main/resources/db/migration/V19__study_team_access.sql), [StudyAccessService](../../backend/src/main/java/br/edu/uepb/clinicalstudypb/security/StudyAccessService.java), testes HTTP e E2E confirmam 403/ausência de dados. Não permanece como reprovação da versão final. |
| **[#65 — carregamento ausente em Minhas Visitas](https://github.com/leonardo-istamilo/ClinicalStudyPB/issues/65)** | Falta do estado de carregamento registrada no QA Android | Corrigido/retestado na #3705; JSON e captura confirmam indicador e ocultação das listas. Consulta remota de 24/11: issue fechada em 12/11/2026. |
| **[#66 — ícones das abas como placeholders](https://github.com/leonardo-istamilo/ClinicalStudyPB/issues/66)** | [Captura anterior](../../docs/qa/sprint2-pendencias-2026-11-12/capturas/antes-icones-abas.png) e registro da comparação visual | Correção visual registrada em `ae20801`, integrada pelo #67; capturas posteriores mostram ícones. Consulta remota de 24/11: issue fechada em 12/11/2026. |

Os READMEs de algumas rodadas ainda descrevem bugs abertos **naquele momento**. Este relatório usa o reteste posterior e o estado remoto conferido, sem apagar a falha inicial. Não foi aberta, fechada ou comentada nenhuma issue nesta tarefa. Não foi localizado teste final ainda reprovado nas fontes examinadas; isso não constitui auditoria exaustiva de todo o backlog de defeitos.

**Atenção operacional da correção V19:** responsável tem acesso implícito; outros profissionais precisam de vínculo explícito em `study_team`. Não há concessão global/backfill automático de coordenadores. Para demonstrar estudos existentes na Review, conferir os vínculos com o responsável/administrador; a restrição não deve ser removida para facilitar a demonstração.

### 6.2 Lacunas e evidências a preservar/anexar

| Lacuna/limite | Ação da equipe |
|---|---|
| Percentual de cobertura de negócio no corte não aferido nesta análise | Preservar/anexar `jacoco.xml`/CSV/HTML do job exato se a Review ou entrega exigir um percentual. Gate aprovado já tem log; não inventar percentual. |
| Retenção limitada de artefatos E2E | Arquivar o HTML, JUnit, capturas e traces relevantes da CI #244 antes de expirarem. Há resultados locais e capturas já versionados; não é necessário refazer aprovação para preencher campos vazios. |
| Roteiro de demonstração citado, mas ausente no corte | O README da Release 2 aponta para `releases/release2/ROTEIRO_DEMONSTRACAO_SPRINT3.md`; esse arquivo não foi localizado em `daceb8f`. Anexar/corrigir a referência se a equipe o utilizar na Review. É lacuna documental, não falha funcional. |
| Azure Boards fornecido como referência, sem consulta direta aos work items | Usar as [capturas de encerramento](../../releases/release2/imagens/azure-sprint3-parte1.webp) e demais imagens da release para a Review; confirmar mudanças de estado posteriores sem reescrever retroativamente o corte. |
| Mobile com mocks, sem resultado do fluxo real | Produzir evidências novas de autenticação/API, emulador/dispositivo e integração na Sprint 4. As 13 aprovações da #3705 e os 23 Jest não preenchem essa lacuna. |
| Alcance dos testes | Chromium desktop e Android emulado demonstrativo; não há comprovação de dispositivo físico, outros navegadores ou homologação/produção neste recorte. Não declarar esses ambientes aprovados. |

### 6.3 Trabalho planejado para a Sprint 4

Conforme o escopo fornecido e a documentação da release, **RF17/RF18 continuam com PBIs abertos**. A próxima sprint deve conectar as telas aos endpoints, integrar a autenticação/proteção do token e validar o fluxo do participante. A **#3866** é a validação do fluxo mobile integrado em emulador/dispositivo; a **#3869** é a integração das verificações mobile ao GitHub Actions. Não são falhas de execução da #3705 nem entregas já comprovadas na Sprint 3.

Para esses itens, anexar futuramente commit/PR, ambiente, resultados de execução, capturas e tratamento de permissões/identidade. Não transferir aprovações dos mocks como se fossem aprovações da integração. A publicação formal da Release 2 e eventual tag devem representar o escopo efetivamente concluído ao final desse trabalho.

## 7. Parecer de QA para a Sprint Review

**Web RF12–RF16: favorável à apresentação e ao aceite dos cenários cobertos na Sprint 3.** Há implementação integrada, provas de persistência e autorização na API, E2E de agendamento/situação, retirada com manutenção do histórico e reteste do defeito de isolamento. A CI do corte confirmou os resultados finais sem falhas nas suítes executadas. A prova de RF14 combina componentes com respostas simuladas e persistência HTTP/PostgreSQL; não se afirma que o E2E #3870 registre resultados pela tela.

**Mobile RF17–RF18: entrega parcial, sem parecer de aceite do fluxo integrado.** O backend próprio está implementado/testado, e a #3705 comprovou as telas nativas demonstrativas no ambiente documentado. Integração API/mobile, validação #3866 e CI mobile #3869 permanecem na Sprint 4. Isso mantém coerência com o PBI aberto, mesmo com as tarefas backend e a #3705 marcadas Done.

**Release 2 completa: não encerrada por este relatório.** O recorte encerra a qualidade da Sprint 3 para a Review, preservando reprovações/retestes, limitações e continuidade. A avaliação de QA subsidia a decisão da equipe/PO; não substitui o aceite do produto nem inventa uma conclusão formal de release.

## 8. Registro de conferência desta entrega

- Revisão documental em 24/11/2026; nenhuma suíte reexecutada nesta tarefa, pois há resultados disponíveis e CI associada ao SHA exato.
- Conferidos: commit/branch/corte, quatro jobs e logs da CI, totais Maven/Vitest/Node/E2E, XMLs históricos, 13 entradas do JSON Android, duas capturas nativas e os testes que sustentam as conclusões principais.
- Resultados locais e remotos não foram somados em um total global. Casos repetidos, subconjuntos, testes ignorados e falhas históricas foram identificados.
- Caminhos relativos e referências deste relatório foram verificados antes da entrega. Somente este arquivo foi adicionado ao repositório; não houve commit ou push.
