# Histórico de testes por sprint

Consolidação das execuções documentadas até **10/12/2026** (America/Sao_Paulo). Este README deve ser atualizado **a cada rodada de testes e no fechamento de cada sprint**.

## Como interpretar

- **Aprovado**: o cenário ou grupo de testes passou na execução indicada. A aprovação se limita ao ambiente e ao alcance do relatório vinculado.
- **Reprovado → Aprovado**: houve falha e posterior revalidação na mesma sprint. As evidências das duas execuções permanecem disponíveis.
- **Célula vazia**: não foi localizado resultado atribuível àquela sprint; não significa aprovação, reprovação ou ausência de testes no código.
- Cada linha representa um cenário ou grupo identificado, e não necessariamente um método de teste. Não somar as linhas nem os totais de rodadas diferentes: há reexecuções dos mesmos testes.
- Os links `R01` a `R21` identificam as rodadas do registro abaixo. Os IDs existentes RF14/RF15/RF16 e E2E foram mantidos; `RF12-CTxx` e `RF13-CTxx` distinguem os `CTxx` dos dois relatórios. Os demais IDs são identificadores estáveis deste histórico.

A [Release 1](../../releases/release1/README.md) abrange Sprint 1 (13–26/10/2026) e Sprint 2 (27/10–09/11/2026). Não foi localizada evidência de execução individualizada da Sprint 1; tarefas concluídas e arquivos de teste não comprovam aprovação. Por isso, sua coluna está vazia. Na Sprint 2, há resultados agregados datados de 09/11, mas não uma matriz individual de todos os cenários.

As pendências 3602, 3640 e 3705 foram **executadas na Sprint 3**, embora o diretório original se chame `sprint2-pendencias-2026-11-12`. Os registros complementares da Release 1 sem atribuição explícita de sprint de execução ficam no registro de rodadas, com essa coluna vazia. Aprovações posteriores não foram copiadas retroativamente para sprints anteriores.

## Errata de evidência R21

O relatório R21 menciona `web/painel-api-real.png`, que está ausente do acervo versionado. O próprio README integra a lista de 213 arquivos com hash no manifesto R21 e foi preservado. O [JUnit original](r2-final/e2e-web.xml) e o [log original](r2-final/logs/e2e-web-final.log) comprovam o cenário executado. A [validação complementar](../../releases/release2/evidencias/revisao/README.md) aponta novas capturas com dados e vazio, geradas sobre `df52bae`.

## Matriz histórica

A rodada [R16] foi executada na **Sprint 4 (24/11 a 07/12/2026)**, conforme o [cronograma da Release 2](../../releases/release2/README.md). O nome da branch `feature/mobile-sprint3` não altera a sprint da execução.

### Regressão e verificações gerais

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| REG-01 | Regressão backend — suíte executada na rodada | | Aprovado: 241 testes [R01] | Reprovado: 486 aprovados e 2 falhas [R14] → Aprovado: 500 testes, zero ignorados, mais 5 integrações [R15] | Aprovado: 525 Surefire + 5 Failsafe, zero ignorados [R16] |
| REG-02 | Regressão web — Vitest e node:test | | Aprovado: 208 + 59 = 267 testes [R02] | Aprovado: 359 + 67 = 426 testes [R15] | Aprovado: 401 Vitest + 67 Node = 468 testes [R16] |
| REG-03 | Regressão de componentes mobile — dados e autenticação simulados | | | Aprovado: 23 testes em 4 suítes [R14] | 87 testes em 13 suítes aprovados; 3 regressões adicionais reprovadas [R16] → Aprovado: 97 testes em 14 suítes, incluindo as regressões corrigidas [R17] |
| REG-04 | Gate de cobertura configurado no Maven | | Aprovado [R01] | Aprovado [R15] | Aprovado: cobertura de linhas 93,69% [R16] |
| REG-05 | Lint, TypeScript e build web | | Aprovado: lint e build, incluindo TypeScript [R02] | Aprovado [R15] | Aprovado [R16] |
| REG-06 | Lint e TypeScript mobile | | | Aprovado [R07], revalidado [R14] | Aprovado [R16]; revalidado [R17] |
| REG-07 | E2E web completo — acompanhamento, retirada e permissões | | | Aprovado: 8 cenários Chromium/API/PostgreSQL [R15] | Aprovado: 8 cenários Chromium/API/PostgreSQL [R16] |

Os números são os de cada versão testada. Os 500 testes Surefire e as 5 integrações Failsafe de [R15] são conjuntos distintos. Testes ignorados não contam como aprovados: [R07] teve 258 aprovações e 3 ignorados; [R13], 469 aprovações e 15 ignorados na execução backend ampliada. A evidência final de isolamento usa as suítes PostgreSQL habilitadas, sem ignorados [R15].

### Módulos existentes — regressão da task 3871

Estes grupos foram revalidados na Sprint 3 [R15]. O detalhamento dos contratos e das permissões está na matriz do relatório; aprovação de testes com mocks não comprova por si só persistência ou E2E.

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF01-REG | Usuários: contratos e acesso administrativo | | | Aprovado [R15] |  |
| RF02-REG | Autenticação: contratos e controle de sessão nas suítes existentes | | | Aprovado [R15] |  |
| RF03-REG | Permissões por perfil nos módulos existentes | | | Aprovado [R15] |  |
| RF04-REG | Estudos: cadastro, consulta/listagem, identidade do responsável e acesso | | | Aprovado [R15] |  |
| RF05-REG | Critérios: listagem, ordenação, filtro por tipo e permissões | | | Aprovado [R15] |  |
| RF06-REG | Visitas previstas e atividades: criação, atualização, ordem e rejeições | | | Aprovado [R15] |  |
| RF07-REG | Transições do estudo: estados permitidos, inválidos e encerramento | | | Aprovado [R15] |  |
| RF08-REG | Candidatos: cadastro, duplicidade e estudo inexistente | | | Aprovado [R15] |  |
| RF09-REG | Elegibilidade: elegível, inelegível, pendente e respostas inconsistentes | | | Aprovado [R15] |  |
| RF10-REG | Consentimento: registro/consulta, duplicidade e estados inválidos | | | Aprovado [R15] |  |
| RF11-REG | Inclusão: elegibilidade, consentimento, duplicidade e lotação | | | Aprovado [R15] |  |
| RF17-REG | Vínculo de usuário ao participante: contratos e permissões | | | Aprovado [R15] |  |
| RF18-REG | Portal: consulta de estudos/visitas próprios, incluindo isolamento entre participantes | | | Aprovado [R15] |  |

### RF06 — visitas previstas e atividades / task 3602

Fatia MVC com dependências simuladas e testes de componentes web; esta rodada não comprova persistência real de RF06 [R07].

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF06-01 | Pesquisador: GET 200, POST 201 e PUT 200 em visitas/atividades | | | Aprovado [R07] |  |
| RF06-02 | Coordenador: GET 200 e escrita POST/PUT 403 | | | Aprovado [R07] |  |
| RF06-03 | Administrador/participante: leitura e escrita 403 | | | Aprovado [R07] |  |
| RF06-04 | Anônimo: 401 nos seis caminhos de visitas/atividades | | | Aprovado [R07] |  |
| RF06-05 | Nome inválido 400, ordem duplicada 409 e estudo inexistente 404 | | | Aprovado [R07] |  |
| RF06-06 | Formulários: obrigatórios, foco/erro, dia zero, negativos, edição e salvamento | | | Aprovado [R07] |  |
| RF06-07 | Cards: ordem das atividades, links conforme perfil e visita sem atividades | | | Aprovado [R07] |  |

### RF11 — concorrência real / task 3640

HTTP, JWT e PostgreSQL reais. A remoção temporária do lock foi um experimento para verificar a detecção de regressão; suas falhas esperadas não são reprovações da versão final, cujo lock foi restaurado [R07].

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF11-CONC-01 | Última vaga, 2 requisições: 1×201 e 1×409; limite preservado | | | Aprovado [R07], revalidado [R15] | Aprovado [R16] |
| RF11-CONC-02 | Última vaga, 8 requisições: 1×201 e 7×409; limite preservado | | | Aprovado [R07], revalidado [R15] | Aprovado [R16] |
| RF11-CONC-03 | Última vaga, 16 requisições: 1×201 e 15×409; limite preservado | | | Aprovado [R07], revalidado [R15] | Aprovado [R16] |
| RF11-CONC-04 | Mesmo candidato, 8 chamadas: uma inclusão persistida | | | Aprovado [R07], revalidado [R15] | Aprovado [R16] |
| RF11-CONC-05 | Estudo lotado, 8 candidatos: 8×409, sem exceder limite | | | Aprovado [R07], revalidado [R15] | Aprovado [R16] |

### Mobile — task 3705

Android 15 em emulador Pixel 5, Expo Go e dados/sessão simulados. Não comprova integração mobile/API [R07].

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| MOB-3705-01 | Login demonstrativo | | | Aprovado [R07] |  |
| MOB-3705-02 | Meus Estudos: títulos e situações de dois estudos fictícios | | | Aprovado [R07] |  |
| MOB-3705-03 | Meus Estudos: carregamento oculta a lista | | | Aprovado [R07] |  |
| MOB-3705-04 | Meus Estudos: estado vazio | | | Aprovado [R07] |  |
| MOB-3705-05 | Meus Estudos: erro e botão de nova tentativa | | | Aprovado [R07] |  |
| MOB-3705-06 | Nova tentativa restaura a lista de estudos | | | Aprovado [R07] |  |
| MOB-3705-07 | Minhas Visitas: próximas/histórico com nomes, datas e situações | | | Aprovado [R07] |  |
| MOB-3705-08 | Minhas Visitas: carregamento oculta as duas listas | | | Reprovado: estado ausente, issue #65 → Aprovado após correção local [R07] |  |
| MOB-3705-09 | Minhas Visitas: estado vazio | | | Aprovado [R07] |  |
| MOB-3705-10 | Minhas Visitas: erro e botão de nova tentativa | | | Aprovado [R07] |  |
| MOB-3705-11 | Nova tentativa restaura a lista de visitas | | | Aprovado [R07] |  |
| MOB-3705-12 | Navegação estudos → visitas → estudos | | | Aprovado [R07] |  |
| MOB-3705-13 | Sair da conta retorna ao login | | | Aprovado [R07] |  |
| MOB-3705-14 | Ícones das abas estudos/calendário | | | Reprovado: placeholders, issue #66 → Aprovado na comparação visual após correção local [R07] |  |

O relatório registra as issues #65 e #66 abertas para revisão/integração naquele momento. A aprovação local não afirma seu fechamento remoto.

### RF12 — agendamento / task 3842

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF12-CT01 | Agendamento bem-sucedido | | | Aprovado [R08] |  |
| RF12-CT02 | Persistência após atualização | | | Aprovado [R08] |  |
| RF12-CT03 | Bloqueio de agendamento duplicado | | | Aprovado [R08] |  |
| RF12-CT04 | Bloqueio de data passada | | | Aprovado [R08] |  |
| RF12-CT05 | Validação de campos obrigatórios | | | Aprovado [R08] |  |
| RF12-CT06 | Somente participantes incluídos | | | Aprovado [R08] |  |
| RF12-CT07 | Agendamentos distintos permitidos | | | Aprovado [R08] |  |
| RF12-CT08 | Isolamento entre estudos | | | Aprovado [R08] |  |
| RF12-CT09 | Consulta pelo pesquisador | | | Aprovado [R08] |  |
| RF12-CT10 | Bloqueio de acesso não autorizado | | | Aprovado [R08] |  |
| RF12-CT11 | Validações HTTP na API real | | | Aprovado [R08] |  |

O relatório original contém `PAprovado` em CT03 e CT09; esses dois erros de digitação foram normalizados para `Aprovado`. O isolamento desta rodada não substitui a revisão de vínculo profissional/estudo realizada em [R15].

### RF13 — situação e auditoria / task 3868

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF13-CT01 | Registrar realização | | | Aprovado [R09] |  |
| RF13-CT02 | Registrar ausência | | | Aprovado [R09] |  |
| RF13-CT03 | Registrar cancelamento | | | Aprovado [R09] |  |
| RF13-CT04 | Desistir da confirmação mantém a situação | | | Aprovado [R09] |  |
| RF13-CT05 | Atualizar a página preserva situações | | | Aprovado [R09] |  |
| RF13-CT06 | Pesquisador consulta sem ações de alteração | | | Aprovado [R09] |  |
| RF13-CT07 | Acesso indevido negado | | | Aprovado [R09] |  |
| RF13-CT08 | Transição inválida: 409 | | | Aprovado [R09] |  |
| RF13-CT09 | Perfil não autorizado: 403 | | | Aprovado [R09] |  |
| RF13-CT10 | Anônimo: 401 | | | Aprovado [R09] |  |
| RF13-CT11 | Situação inexistente: 400 | | | Aprovado [R09] |  |
| RF13-CT12 | Agendamento inexistente: 404 | | | Aprovado [R09] |  |
| RF13-CT13 | Histórico das transições correto | | | Aprovado [R09] |  |

### RF14 — resultados fictícios / PBI 22

Contratos MVC, persistência HTTP/PostgreSQL e componentes web com fetch simulado; não houve E2E de navegador nesta rodada [R10].

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF14-01 | Pesquisador registra resultado: 201 e contrato correto | | | Aprovado [R10] |  |
| RF14-02 | Escrita negada aos demais perfis: 403; anônimo: 401 | | | Aprovado [R10] |  |
| RF14-03 | Pesquisador/coordenador consultam; demais perfis bloqueados | | | Aprovado [R10] |  |
| RF14-04 | Obrigatórios, espaços, limite de caracteres e UUID inválido: 400 | | | Aprovado [R10] |  |
| RF14-05 | AGENDADA/AUSENTE/CANCELADA: 422, sem inserção | | | Aprovado [R10] |  |
| RF14-06 | Resultado duplicado: 409, somente uma linha | | | Aprovado [R10] |  |
| RF14-07 | Vínculo inconsistente de estudo/visita/atividade: 404, sem gravação | | | Aprovado [R10] |  |
| RF14-08 | POST confirmado por leitura independente; espaços normalizados | | | Aprovado [R10] |  |
| RF14-09 | Banco rejeita valor em branco e vínculos inconsistentes | | | Aprovado [R10] |  |
| RF14-10 | Formulário: Bearer/payload, sucesso e consulta após remontagem | | | Aprovado [R10] |  |
| RF14-11 | Obrigatórios impedem POST; atividade usada desabilitada | | | Aprovado [R10] |  |
| RF14-12 | Erros 409/422/500 sem falso sucesso, botão liberado | | | Aprovado [R10] |  |
| RF14-13 | 401 direciona ao login; 403 ao acesso negado, sem logout | | | Aprovado [R10] |  |
| RF14-14 | Coordenador consulta sem registrar resultados | | | Aprovado [R10] |  |

### RF15 — histórico de visitas e avaliações / PBI 23

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF15-01 | Contrato: participante, estudo, visitas, situações e avaliações | | | Aprovado [R11] |  |
| RF15-02 | Visitas em ordem crescente mesmo inseridas fora de ordem | | | Aprovado [R11] |  |
| RF15-03 | Avaliações da API em ordem decrescente e desempate por ID | | | Aprovado [R11] |  |
| RF15-04 | Dois participantes do mesmo estudo: registros isolados | | | Aprovado [R11] |  |
| RF15-05 | Estudo B com participante A: 404, sem registros | | | Aprovado [R11] |  |
| RF15-06 | Sem visitas: vazio; UUID malformado: 400 | | | Aprovado [R11] |  |
| RF15-07 | Admin/participante: 403; anônimo: 401 | | | Aprovado [R11] |  |
| RF15-08 | Pesquisador sem vínculo não acessa histórico de outro estudo | | | **Reprovado: 200 e dados expostos [R11], reproduzido [R14] → Aprovado: 403 sem dados [R15]** |  |
| RF15-09 | Coordenador sem vínculo não acessa histórico de outro estudo | | | **Reprovado: 200 e dados expostos [R11], reproduzido [R14] → Aprovado: 403 sem dados [R15]** |  |
| RF15-10 | Timeline crescente com atividade, situação e observações | | | Aprovado [R11] |  |
| RF15-11 | Filtros por situação, período, busca e limpeza | | | Aprovado [R11] |  |
| RF15-12 | Trocar participante/estudo oculta dados antigos durante carregamento | | | Aprovado [R11] |  |
| RF15-13 | Resposta atrasada ignorada e requisição anterior abortada | | | Aprovado [R11] |  |
| RF15-14 | Participante fora da lista não gera consulta nem exibe dados anteriores | | | Aprovado [R11] |  |
| RF15-15 | Erro não vira lista vazia; nova tentativa funciona | | | Aprovado [R11] |  |
| RF15-16 | 401/403 direcionam corretamente sem conteúdo do histórico | | | Aprovado [R11] |  |
| RF15-17 | Rota permite pesquisador/coordenador e bloqueia demais antes do fetch | | | Aprovado [R11] |  |

O aceite inicial do PBI 23 foi **reprovado** por RF15-QA-01. A aprovação posterior está em [R15], com as expectativas originais de bloqueio mantidas. A API ordena avaliações da mais recente para a mais antiga; a timeline web apresenta cronologia crescente. Os dois comportamentos foram verificados.

### RF16 — retirada e preservação / task 3855

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RF16-01 | Coordenador retira: 201, data, motivo e autor persistidos | | | Aprovado [R13] |  |
| RF16-02 | GET posterior e novo login recuperam a retirada | | | Aprovado [R13] |  |
| RF16-03 | Cancelar confirmação não grava; confirmação exige aceite | | | Aprovado [R13] |  |
| RF16-04 | Visitas agendadas canceladas com uma auditoria por visita | | | Aprovado [R13] |  |
| RF16-05 | Visitas terminais preservam IDs, datas e situações | | | Aprovado [R13] |  |
| RF16-06 | Resultado, observação, data e auditoria anteriores inalterados | | | Aprovado [R13] |  |
| RF16-07 | Candidato/participante preservados e outro participante inalterado | | | Aprovado [R13] |  |
| RF16-08 | Retirada duplicada: 409, sem sobrescrita nem nova auditoria | | | Aprovado [R13] |  |
| RF16-09 | Segunda confirmação desatualizada: 409, sem falso sucesso | | | Aprovado [R13] |  |
| RF16-10 | Novo agendamento para retirado: 422, sem inserção | | | Aprovado [R13] |  |
| RF16-11 | Reatribuir agendamento ao retirado: 422, original preservado | | | Aprovado [R13] |  |
| RF16-12 | Alterar agendamento cancelado pela retirada: 422 | | | Aprovado [R13] |  |
| RF16-13 | Interface remove ações proibidas e informa todos retirados | | | Aprovado [R13] |  |
| RF16-14 | Pesquisador consulta histórico/avaliação sem ação de retirada | | | Aprovado [R13] |  |
| RF16-15 | Admin/pesquisador/participante não retiram: 403, sem efeitos no banco | | | Aprovado [R13] |  |
| RF16-16 | Anônimo 401, estudo incompatível 404, motivo longo 400 e ativo sem retirada GET 404 | | | Aprovado [R13] |  |
| RF16-17 | Sem visitas/corpo/motivo: retirada com motivo nulo e zero cancelamentos | | | Aprovado [R13] |  |

### Escopo de estudo, equipe e portal — task 3871

JWT, usuários persistidos e PostgreSQL reais em `StudyPermissionsHttpTest` [R15].

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| PERM-3871-01 | Profissionais externos: 403 nas rotas do estudo e estudo ausente da listagem | | | Aprovado [R15] |  |
| PERM-3871-02 | Escrita externa não altera visita/retirada nem concede vínculo próprio | | | Aprovado [R15] |  |
| PERM-3871-03 | Administrador/responsável concedem vínculo idempotente; coordenador não gerencia equipe | | | Aprovado [R15] |  |
| PERM-3871-04 | Revogação bloqueia a próxima consulta com o mesmo JWT | | | Aprovado [R15] |  |
| PERM-3871-05 | Pesquisador vinculado não gerencia equipe nem assume metadados do estudo | | | Aprovado [R15] |  |
| PERM-3871-06 | Gestão recusa participante, inativo, e-mail inválido e remoção do responsável | | | Aprovado [R15] |  |
| PERM-3871-07 | Portal só retorna dados da pessoa do JWT, com duas pessoas/dois estudos | | | Aprovado [R15] |  |
| PERM-3871-08 | Profissionais não acessam portal; vínculo não amplia ações do perfil | | | Aprovado [R15] |  |
| PERM-3871-09 | Pesquisador não cria estudo usando outro responsável | | | Aprovado [R15] |  |

### E2E web — Chromium, API e PostgreSQL reais

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| E2E-3870-01 | Agendar, registrar REALIZADA, conferir persistência/auditoria e consultar histórico | | | Aprovado: 2 repetições [R12], revalidado [R13] e [R15] | Aprovado [R16] |
| E2E-3870-02 | Agendar, registrar AUSENTE, conferir persistência/auditoria e consultar histórico | | | Aprovado: 2 repetições [R12], revalidado [R13] e [R15] | Aprovado [R16] |
| E2E-3870-03 | Agendar, registrar CANCELADA, conferir persistência/auditoria e consultar histórico | | | Aprovado: 2 repetições [R12], revalidado [R13] e [R15] | Aprovado [R16] |
| E2E-3855-01 | Retirada persiste, bloqueia agendamentos e preserva histórico/avaliações | | | Aprovado e repetido duas vezes [R13], revalidado [R15] | Aprovado [R16] |
| E2E-3855-02 | Confirmação desatualizada em segundo contexto: 409, sem falso sucesso | | | Aprovado e repetido duas vezes [R13], revalidado [R15] | Aprovado [R16] |
| E2E-3871-01 | Negar acesso externo, conceder e revogar vínculo pela tela Equipe | | | Aprovado [R15] | Aprovado [R16] |
| E2E-3871-02 | Rotas profissionais bloqueiam ADMIN conforme matriz | | | Aprovado [R15] | Aprovado [R16] |
| E2E-3871-03 | Rotas profissionais bloqueiam PARTICIPANTE conforme matriz | | | Aprovado [R15] | Aprovado [R16] |

### Mobile integrado à API — PR 89 (R16–R17)

Rodada [R16]: testes Jest com rede simulada e exercício no Expo Web com API/PostgreSQL reais. A geração de bundles Android/iOS foi aprovada; execução em dispositivo nativo permanece pendente.

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| MOB-89-01 | Swagger, URL da API, CORS e login do DataSeeder; erros 400/401 | | | | Aprovado [R16]; revalidado [R17] |
| MOB-89-02 | Login, restauração, proteção sem sessão e logout/voltar | | | | Aprovado em Jest e Expo Web/API real [R16]; revalidado [R17] |
| MOB-89-03 | Encerrar sessão após 401 durante o uso | | | | **Reprovado: mantém token e rota protegida; MOB89-QA-01 [R16]** → **Aprovado: sessão invalidada em Jest e API real [R17]** |
| MOB-89-04 | Meus Estudos: resposta autenticada, loading, vazio, erro e retry | | | | Aprovado em Jest; lista/vazio também exercitados com API real [R16]; revalidado [R17] |
| MOB-89-05 | Minhas Visitas: próximas, histórico, situações, vazio, erro e retry | | | | Aprovado em Jest; próximas/histórico também exercitados com API real [R16]; revalidado [R17] |
| MOB-89-06 | Confirmar presença e solicitar reagendamento com feedback | | | | Aprovado em Jest e Expo Web/API real [R16]; revalidado [R17] |
| MOB-89-07 | Atualizar visitas ao retornar à aba após decisão da equipe | | | | **Reprovado: exibe situação/data antigas; MOB89-QA-02 [R16]** → **Aprovado: situação e data atualizadas ao retornar [R17]** |
| MOB-89-08 | Manter solicitação visível quando o horário original vence | | | | **Reprovado em Jest: situação omitida no histórico; MOB89-QA-03 [R16]** → **Aprovado em Jest e API real: solicitação no histórico sem ações [R17]** |
| MOB-89-09 | Solicitar retirada, confirmar e atualizar estudo após processamento | | | | Aprovado em Jest e Expo Web/API real [R16]; revalidado [R17] |
| MOB-89-10 | Bundles Android, iOS e Web | | | | Aprovado [R16]; revalidado [R17] |
| MOB-89-11 | Execução nativa e SecureStore em dispositivo | | | | Pendente: sem dispositivo/emulador conectado [R16]; pendência mantida [R17] |

### Release 2 — fechamento técnico e Android físico (R18–R20)

| Task | Cenário | Resultado Sprint 4 |
|---|---|---|
| #3861 e #3866 | Isolamento A → B → A, atualização das visitas e restrição por perfil | Aprovado no Galaxy A54 e na API [R20] |
| #4189 | Presença e decisões de reagendamento entre app, web e banco | Reprovado no seletor Android → aprovado após ajuste [R20] |
| #4199 | Retirada voluntária e preservação do histórico | Aprovado no percurso Android, web e PostgreSQL [R20] |
| #4202 | Confirmação e persistência após reautenticação | Aprovado no Pixel 5 emulado [R19] e no Galaxy A54 por Wi-Fi [R20] |
| #3869 | Workflow mobile | Cinco jobs de CI aprovados no push de `1c5f137`, incluindo o job mobile. Execução no PR da versão final pendente. [Run de push](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/47965603829) |
| #4195 e #4201 | Indicadores, relatório, permissões e impressão | Aprovado nas APIs e na tela de relatório. Falta a interface do painel RF21 [R18] |
| #4204 | Regressão integrada e linhas de negócio | Regressão local aprovada e 771/839 linhas dos serviços cobertas, 91,90% [R18] |

### Release 2 — validação após o PR #93 (R21)

| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| R2-RF21-01 | Painel web/API real: dados, vazio, atualização, vínculo e consistência RF11/RF22 | | | | Aprovado [R21] |
| R2-PAG-01 | Seletores RF21/RF22 com 103 estudos em duas páginas reais | | | | Aprovado [R21] |
| R2-V22-01 | Upgrade V21 → V22 com histórico, unicidade parcial e reaplicação | | | | Aprovado [R21] |
| R2-CONC-01 | Pedidos simultâneos e retirada direta concorrente com aprovação | | | | Aprovado [R21] |
| R2-ANDROID-01 | Galaxy A54: presença, reagendamento, isolamento e retirada com rejeição/reenvio | | | | 4 cenários aprovados, 24 verificações [R21] |
| R2-COV-01 | Mínimo de 80% em cada serviço com regressão completa | | | | 22 serviços acima de 80%; agregado 95,09% [R21] |
| R2-CI-01 | Cinco jobs do merge #93 | | | | Aprovados no SHA 5e6dcf3; CI das alterações locais pendente [R21] |

## Registro das rodadas e fontes

Evidência histórica complementar: [correção e regressão do PR #88 — RF19, de 02/12/2026](pr88/comentario-pr-88.md). Os sete arquivos foram movidos de `artifacts/pr-88/` para `docs/qa/pr88/` em 10/12/2026, com hashes SHA-256 preservados. Esta reorganização não representa uma nova execução de testes.

Cada ID abaixo identifica uma campanha documentada; os relatórios vinculados preservam os comandos e as execuções/repetições de cada suíte. Novas rodadas devem ser acrescentadas, inclusive quando houver reprovação. Não substituir a evidência anterior.

| Rodada | Data | Sprint de execução documentada | Resultado registrado e alcance | Fonte |
|---|---|---|---|---|
| R01 | 09/11/2026 | 2 | Backend: 241/241 aprovados, zero falhas/ignorados; Maven verify e gate aprovados. Commit `8111941`. | [README principal de 09/11][R01] |
| R02 | 09/11/2026 | 2 | Web: 208 Vitest + 59 Node = 267 aprovados; lint/build aprovados; respostas simuladas. | [README web de 09/11][R02] |
| R03 | 10/11/2026 | | Backend: 241 aprovados; gate agregado aprovado, mas recorte de oito serviços em 79,04%, abaixo da referência de 80%. Commit `ea5bb2d`. Complemento posterior ao encerramento das Sprints 1/2. | [Relatório][R03] e [execução](../../releases/release1/evidencias/testes-leonardo/execucao.md) |
| R04 | 10/11/2026 | | Web no merge `dd659cd`: 211 Vitest + 59 Node = 270 aprovados; lint/build aprovados. Não confundir com os 267 de 09/11. | [Release 1, seção 5][R04] |
| R05 | Não individualizada | | Mobile: 21 aprovados em 4 suítes após tentativa com 3 timeouts; lint reprovado por configuração ESLint. Seis cenários manuais de login Expo Web aprovados, com mocks. Sem data/sprint segura para cada execução. | [Release 1, seções 5 e 7.6][R05] |
| R06 | 11/11/2026 | | Backend: 250 aprovados, zero ignorados; oito serviços em 92,44% após 9 testes de atividades. Gate aprovado. Base `9aa91f5` mais snapshot local; complemento pós-Sprints 1/2. | [Relatório][R06] e [execução](../../releases/release1/evidencias/testes-leonardo-20261111/execucao.md) |
| R07 | 12/11/2026 | 3 | Tasks 3602/3640/3705: backend 258 aprovados + 3 ignorados; RF06 API 12 aprovados (subconjunto); 5 integrações concorrentes aprovadas; web 223 + 59; mobile 23 componentes e 13 cenários Android aprovados. Loading e ícones corrigidos localmente. Lint/tipos/build conforme relatório. | [Pendências da Sprint 2 executadas na Sprint 3][R07] |
| R08 | 18/11/2026 | 3 | RF12: 11 cenários funcionais aprovados; suítes backend, integração PostgreSQL, web, lint/build aprovados, sem contagem total informada. | [Task 3842][R08] |
| R09 | 21/11/2026 | 3 | RF13: 13 cenários funcionais aprovados; suítes backend/web, lint/build aprovados, sem contagem total informada. | [Task 3868][R09] |
| R10 | 23/11/2026 | 3 | RF14: 42 backend e 16 web aprovados; contratos, persistência e constraints reais; web com fetch simulado. | [PBI 22 / RF14][R10] |
| R11 | 23/11/2026 | 3 | RF15: **reprovado**, 16 backend aprovados e 2 falhas de autorização; 25 web aprovados. RF15-QA-01 expõe histórico para pesquisador/coordenador sem vínculo. | [PBI 23 / RF15][R11] |
| R12 | 23/11/2026 | 3 | Task 3870: 3 cenários E2E × 2 repetições = 6 aprovações, sem retries; regressão web 359 + 67 aprovada. Não revalida o defeito RF15. | [Task 3870 / E2E][R12] |
| R13 | 23/11/2026 | 3 | RF16: 54 backend focados (incluem 9 HTTP/PostgreSQL); regressão ampliada 469 aprovados + 15 ignorados e 5 integrações; web 359 + 67; E2E completo 5 aprovados; repetição RF16 2 cenários × 2 = 4 aprovações. RF15 opt-in não habilitado nessa regressão. | [Task 3855 / RF16][R13] |
| R14 | 23/11/2026, antes da correção | 3 | Task 3871: **reprovado**, 486 backend aprovados e 2 falhas de autorização, zero ignorados; web Vitest 359 e mobile Jest 23 aprovados; lint/tipos aprovados. | [Relatório][R14] e [log anterior](pbi27-task3871-regressao/logs/backend-antes.log) |
| R15 | 23/11/2026, após a correção | 3 | Task 3871: 500 backend aprovados, zero ignorados + 5 integrações; web 359 + 67; E2E 8; gate, lint/tipos aprovados. Checagem Maven sem banco: 460 aprovados + 29 métodos ignorados, distinta da validação completa. RF15-QA-01 corrigido/revalidado. | [Relatório][R15], [backend](pbi27-task3871-regressao/logs/backend-depois.log) e [JUnit E2E](pbi27-task3871-regressao/logs/e2e-junit.xml) |
| R16 | 03/12/2026 | 4 | PR #89, commit `9afa688`: 87 mobile aprovados + 3 regressões adicionais reprovadas; 525 backend + 5 integrações, zero ignorados; web 401 + 67; E2E 8. Lint/tipos, build web e bundles Android/iOS/Web aprovados. Expo Web/API real confirma dois defeitos; execução nativa pendente. | [Relatório][R16], [resumo](sprint4-mobile-pr89-2026-12-03/relatorios/resumo-execucao.json) e [regressões](sprint4-mobile-pr89-2026-12-03/logs/mobile-regressoes.log) |
| R17 | 03/12/2026, após correções | 4 | PR #89, base `9afa688` + alterações locais: 97 mobile aprovados em 14 suítes; 10 regressões novas; lint/tipos e bundles Android/iOS/Web aprovados; 13 verificações Chromium/API real aprovadas. MOB89-QA-01/02/03 corrigidos/revalidados, execução nativa pendente. Backend/web não reexecutados. | [Relatório][R17], [resumo](sprint4-mobile-pr89-correcao-2026-12-03/relatorios/resumo-execucao.json) e [capturas](sprint4-mobile-pr89-correcao-2026-12-03/capturas/) |
| R18 | 07/12/2026 | 4 | Regressão da Release 2: 525 Surefire, 5 Failsafe, 430 Vitest, 67 Node, 12 Playwright e 97 Jest aprovados nas execuções finais. JaCoCo de 91,90% nos serviços e 93,69% no bundle. O caso Android esteve ignorado nessa rodada. | [Relatório][R18] |
| R19 | 07/12/2026 | 4 | Execução focada da #4202 no Pixel 5 emulado com API e PostgreSQL de QA. Um caso aprovado após ajuste do executor no Windows e recuperação do AVD. | [Relatório e evidências][R19] |
| R20 | 08/12/2026 | Reteste da 4 | Galaxy A54 via Wi-Fi. #4202 aprovada na rodada inicial, com falha de seletor na #4189. Reteste aprovou 3 cenários, cobrindo #4189, #4199 e #3861/#3866. Quatro casos web/API reexecutados e aprovados em separado. | [Relatório e evidências][R20] |
| R21 | 10/12/2026 | Reteste da 4 | Base PR #93: 536 Surefire + 7 Failsafe, 531 web, 98 mobile e 14 E2E web aprovados. Caso Android ignorado no run web, aprovado separadamente; 4 cenários físicos/24 verificações. Serviços 95,09%, todos os 22 acima de 80%. CI do merge #93: 5/5; alterações locais pendentes de CI. | [Relatório][R21] |

O recorte de cobertura de [R03] e o gate agregado medem conjuntos diferentes: testes aprovados não significam que todo recorte de cobertura atingiu 80%. O complemento [R06] preserva os dois registros. A existência de workflows não é evidência de execução remota aprovada; não foi preenchido resultado de CI sem log de execução associado.

## Atualização a cada rodada e sprint

Responsável: quem executar a rodada registra o resultado; o QA/revisor confere as fontes no PR. No fechamento da sprint, o QA revisa também as células vazias e as reprovações pendentes.

1. Executar os testes do escopo com dados fictícios. Salvar um relatório por rodada em `docs/qa/<sprint-task-rodada>/`, com data/fuso, sprint de execução, task/PBI, commit-base (e alterações locais, se existirem), ambiente, comandos e logs/capturas/XML. Informar aprovados, falhas, erros e ignorados separadamente.
2. Acrescentar uma linha ao **Registro das rodadas e fontes**, com novo ID `R18`, `R19` etc. Não renumerar IDs existentes nem sobrescrever os relatórios anteriores. Para repetição/correção, registrar o novo resultado e vinculá-lo à reprovação original.
3. Atualizar as linhas dos cenários executados na coluna da **sprint em que o teste rodou**. Conservar o ID e as evidências anteriores; acrescentar o novo resultado/rodada. Uma aprovação deve ter execução documentada, inclusive para testes negativos cujo resultado esperado é 4xx.
4. Ao começar a próxima sprint, acrescentar `Resultado Sprint 4` (depois `Sprint 5` etc.) **em todas as tabelas da matriz** e deixar as células vazias até existir execução registrada. Não copiar aprovações anteriores. Criar linhas para cenários novos, mantendo as células de sprints anteriores vazias.
5. No fechamento, conferir a última execução de cada cenário, revalidar correções e explicar testes ignorados, não executados e falhas ainda abertas. Não marcar um requisito como aprovado se houver falha impeditiva no seu aceite.
6. Incluir o README e as evidências no PR da task/sprint e marcar o item correspondente do [checklist do autor](../../.github/PULL_REQUEST_TEMPLATE.md). A atualização é parte do registro de QA; este arquivo não executa testes nem se atualiza automaticamente.

Modelo para uma nova linha de cenário (acrescentar colunas das sprints seguintes conforme necessário):

```markdown
| ID | Cenário | Resultado Sprint 1 | Resultado Sprint 2 | Resultado Sprint 3 | Resultado Sprint 4 |
|---|---|---|---|---|---|
| RFXX-01 | Descrição e resultado esperado | | | | Aprovado [R18] |
```

## Fontes e limites desta consolidação

Na consolidação original até 23/11/2026, foram consultados os READMEs principal, web, mobile e das releases, os relatórios backend de 10/11 e 11/11, o roteiro de testes e os oito relatórios de QA então existentes nesta pasta. Modelos de release sem execução documentada não geraram aprovações nesta matriz.

A rodada [R16] acrescenta o relatório, logs, capturas, JUnit e cobertura da revisão do PR #89, executada em 03/12/2026. As três falhas adicionais foram corrigidas e revalidadas na [R17]; a R16 preserva as reprovações originais, sem sobrescrita.

O arquivamento da R16 foi documental. A R17 registra a reexecução mobile e o exercício com API real após as correções, sem reexecutar as suítes backend/web. Os resultados pertencem às versões e ambientes das fontes. Mobile demonstrativo, testes com mocks, HTTP com banco e E2E foram mantidos distintos. As reprovações conhecidas foram preservadas com sua revalidação quando documentada.

[R01]: https://github.com/leonardo-istamilo/ClinicalStudyPB/blob/0a2b2b7618b0bf21108d2916f0e693243c450504/README.md#6-testes-e-cobertura
[R02]: https://github.com/leonardo-istamilo/ClinicalStudyPB/blob/35045f081cb75d405bf84d311fbcbcb225c8754c/web/README.md#8-comandos-e-testes
[R03]: ../../releases/release1/evidencias/testes-leonardo/README.md
[R04]: ../../releases/release1/README.md#5-testes-e-cobertura
[R05]: ../../releases/release1/README.md#76-contribuição-mobile-de-joaquim-e-rastreabilidade-das-tasks
[R06]: ../../releases/release1/evidencias/testes-leonardo-20261111/README.md
[R07]: sprint2-pendencias-2026-11-12/README.md
[R08]: sprint3-task3842-rf12/README.md
[R09]: sprint3-task3868-rf13/README.md
[R10]: pbi22-rf14/README.md
[R11]: pbi23-rf15/README.md
[R12]: pbi27-task3870-e2e/README.md
[R13]: pbi24-task3855-rf16/README.md
[R14]: pbi27-task3871-regressao/README.md
[R15]: pbi27-task3871-regressao/README.md
[R16]: sprint4-mobile-pr89-2026-12-03/README.md
[R17]: sprint4-mobile-pr89-correcao-2026-12-03/README.md
[R18]: ../../releases/release2/relatorio-qualidade-release2.md#execuções-da-candidata
[R19]: ../../releases/release2/relatorio-qualidade-release2.md#execução-nativa-da-4202
[R20]: ../../releases/release2/relatorio-qualidade-release2.md#rodada-em-android-físico-de-08122026

[R21]: r2-final/README.md
