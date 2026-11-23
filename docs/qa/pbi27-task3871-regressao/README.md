# QA — PBI 27 / Task 3871 — Regressão e permissões

Execução: **23/11/2026**, America/Sao_Paulo. Base: `3e4941f`. Dados exclusivamente fictícios em PostgreSQL de QA separado do desenvolvimento.

## Aceite e resultado

**Aprovado nos cenários executados, após corrigir o problema crítico RF15-QA-01.** A revisão inicial reproduziu duas falhas de autorização: pesquisador e coordenador sem vínculo consultavam o histórico de outro estudo com HTTP 200. A expectativa original dos testes foi mantida; após a correção, ambos recebem 403 sem visitas ou avaliações.

| Verificação | Antes | Após a correção |
|---|---|---|
| Backend com todas as suítes PostgreSQL habilitadas | 488 testes: 486 aprovados e 2 falhas, zero ignorados | **500 aprovados**, zero falhas/erros/ignorados |
| Integrações RF11/Failsafe | Não executadas após falha da etapa anterior | **5 aprovadas** |
| Gate de cobertura Maven | Não alcançado após falha | Aprovado |
| Web Vitest | 359 aprovados | **359 aprovados** |
| Web node:test | — | **67 aprovados** |
| Mobile Jest | **23 aprovados**, 4 suítes | Sem alteração do aplicativo; resultado preservado |
| E2E Chromium | — | **8 aprovados**: acompanhamento, retirada e permissões |
| TypeScript/lint web e mobile | Aprovados | Aprovados |

O empacotamento do backend dentro do comando E2E pula os testes Maven para construir a aplicação. Isso não substitui a execução backend acima, feita separadamente com todos os testes de banco habilitados. O mobile atual utiliza dados/sessão demonstrativos: os 23 testes não comprovam integração mobile → API.

Também foi executado `mvn verify` sem banco/variáveis opt-in, zerando antes o arquivo de cobertura: 460 aprovações, 29 métodos de suítes de banco ignorados e gate de cobertura aprovado. Essa checagem mantém o job Maven padrão compatível; a evidência de isolamento é a execução completa com zero ignorados.

## Problema crítico encontrado e corrigido

**RF15-QA-01 — exposição de informações entre estudos.** O perfil permitia acessar a funcionalidade, mas não havia associação entre profissional e estudo. IDs válidos do estudo/participante bastavam para recuperar visitas e avaliações. O problema também possibilitava acessar esses dados por consultas alternativas, como resultados e agendamentos.

Correção aplicada:

- Migration **V19** cria `study_team`, com estudo, profissional, usuário que concedeu o acesso e data da concessão.
- Responsável possui acesso implícito; demais pesquisadores/coordenadores precisam de vínculo explícito e usuário ativo.
- As rotas de estudo verificam vínculo além das permissões por perfil. A regra cobre os endpoints antigos e novos, inclusive consultas alternativas ao histórico.
- A listagem paginada de estudos filtra os registros acessíveis ao profissional; o administrador mantém a consulta administrativa.
- Vínculo não eleva perfil: coordenador não registra resultados; pesquisador não agenda ou registra retirada; administrador não ganha acesso aos endpoints clínicos.
- Somente pesquisador responsável e administrador podem vincular/revogar profissionais. Essa política foi confirmada pelo usuário durante a task.
- Revogação é consultada na próxima requisição, mesmo com JWT emitido antes da remoção.
- Pesquisador cria estudo sob sua própria responsabilidade; metadados e equipe só podem ser gerenciados pelo responsável/administrador, impedindo tomada de estudo por um pesquisador apenas vinculado.

A tela **Equipe** foi adicionada às ações de estudos do responsável/administrador. Aceita o e-mail de um PESQUISADOR/COORDENADOR ativo, lista a equipe e permite revogar vínculos. A API verifica a autorização independentemente do link/rota da interface.

### Aplicação da migration e estudos existentes

**Não há concessão global nem backfill automático de coordenadores.** Após aplicar a V19, o responsável ou administrador precisa vincular os profissionais existentes antes de eles operarem os estudos. Isso é necessário para remover a exposição; atribuir todos os estudos a todos os coordenadores preservaria a falha.

O responsável atual continua autorizado sem inclusão na equipe. Vínculos não mudam permissões do papel nem o acesso do participante aos próprios registros no portal.

## Matriz de permissões revisada

Em todas as linhas profissionais, **P/C exige responsabilidade ou vínculo com o estudo**, além do papel. `P` = PESQUISADOR; `C` = COORDENADOR; `A` = ADMIN. Anônimo recebe 401 nas APIs protegidas e é direcionado ao login na web.

| Módulo/rotas | Leitura | Escrita/ação | Verificação |
|---|---|---|---|
| Usuários RF01 — `/api/users` | A | A | Suítes API e testes web existentes |
| Estudos RF04 — `/api/studies` | A: administrativa; P/C: apenas acessíveis | Criar A/P; editar A/responsável | API, teste real de listagem/identidade e E2E |
| Critérios RF05 e visitas/atividades RF06 | P/C | P | Regressão de contratos/perfis; escopo real no interceptor |
| Estado do estudo RF07 | P/C | P/C | Regressão de transições e permissões |
| Candidatos, elegibilidade, consentimento e inclusão RF08–RF11 | P/C | C | Regressão API/serviço e integração de concorrência |
| Agendamentos RF12 | P/C | C | API, PostgreSQL e E2E |
| Situação/auditoria RF13 | P/C | C | API, PostgreSQL e E2E |
| Resultados RF14 | P/C | P | API, persistência e caso real de C sem escrita |
| Histórico profissional RF15 | P/C | Consulta | Testes originais reprovados reexecutados + bloqueio de rotas alternativas |
| Retirada RF16 | P/C | C | Regressão real de retirada/duplicidade/histórico e E2E |
| Vínculo de usuário ao participante RF17 | P/C consultam inclusão | C | Suítes API/serviço existentes, agora com escopo de estudo |
| Portal RF17/RF18 — `/api/me/studies`, `/api/me/visits` | Somente PARTICIPANTE, registros do JWT | Consulta | Teste real com duas pessoas e dois estudos + matriz API existente |
| Equipe — `/api/studies/{studyId}/team` | A/responsável | A/responsável | Testes reais de concessão/revogação, idempotência e proibição de escalada |

Telas profissionais de agendamento, resultados, participantes e histórico continuam bloqueadas para ADMIN/PARTICIPANTE. A tela Equipe aceita o papel ADMIN/PESQUISADOR na rota, mas o backend exige administrador ou responsável. Ações de edição/equipe são ocultadas para pesquisador apenas vinculado. O portal do participante é uma API própria; esta entrega não cria telas web de participante.

## Cobertura nova de segurança

`StudyPermissionsHttpTest` usa JWT, usuários persistidos, serviços e PostgreSQL reais, sem mockar o controle de acesso. Verifica:

1. Pesquisador/coordenador externos: 403 em estudo, candidatos, protocolo, inclusão, agendamentos, resultados, auditoria, histórico, retirada e equipe; estudo ausente da listagem.
2. Tentativas de escrita externa não alteram visita/retirada nem concedem vínculo ao próprio usuário.
3. Administrador e responsável concedem vínculo de forma idempotente; coordenador vinculado consulta, mas não gerencia equipe.
4. Revogação bloqueia imediatamente a próxima consulta com o mesmo JWT.
5. Pesquisador vinculado não gerencia equipe nem assume os metadados do estudo.
6. Participante, usuário inativo, e-mail inválido e tentativa de remover o responsável são recusados na gestão da equipe.
7. Portal retorna somente estudos/visitas da pessoa do token, mesmo com outra pessoa no mesmo estudo ou filtro para estudo não autorizado.
8. Papéis profissionais não acessam o portal do participante; vínculo não amplia permissões de escrita por papel.
9. Pesquisador não cria estudo usando a identidade de outro responsável.

Os slices MVC existentes recebem um mock do serviço de vínculo para continuar isolando contratos/perfis. **Os testes de escopo acima e os dois testes originais de RF15 não usam esse mock**. As fixtures positivas passaram a declarar explicitamente sua equipe; os testes negativos continuam sem vínculo. Nenhum teste foi desabilitado ou alterado para aceitar exposição.

## Reprodução

Pré-requisitos: Java 21, Maven, Node 24, Docker; portas 55432, 18080 e 4173 livres.

Na raiz, PowerShell:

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

# Apenas autorização e os casos originalmente reprovados:
mvn -B -f backend/pom.xml '-Dtest=StudyPermissionsHttpTest,ParticipantHistoryHttpIsolationTest' test
```

Os testes de banco são opt-in; as quatro variáveis acima evitam regressão parcial com suítes ignoradas. O CI PostgreSQL agora as habilita e publica relatórios Surefire/Failsafe. Localmente foi usado `-o` no Maven porque as dependências estavam em cache.

Em `web/`:

```powershell
npm ci
npx playwright install chromium
npm run test:e2e
# Apenas permissões:
npm run test:e2e -- permissoes.spec.ts
npx vitest run --configLoader runner
node --test tests/*.test.mjs
npm run lint
npm run test:e2e:types
```

Em Linux: `npx playwright install --with-deps chromium`. O comando E2E compila a aplicação, verifica tipos e gerencia API/web; o Maven offline opcional usa `$env:E2E_MAVEN_OFFLINE='true'` quando todas as dependências estão em cache.

Em `mobile/`: `npm run test:ci -- --runInBand`, `npm run lint` e `npx tsc --noEmit`.

## Evidências

- [Backend antes: duas falhas de autorização](logs/backend-antes.log)
- [Backend após: regressão e cobertura](logs/backend-depois.log)
- [Web antes](logs/web-antes.log), [web após](logs/web-depois.log) e [tipos/lint](logs/web-checks.log)
- [Mobile: testes](logs/mobile-antes.log) e [lint/tipos](logs/mobile-checks.log)
- [E2E: oito aprovações](logs/e2e.log) e [JUnit](logs/e2e-junit.xml)
- [Maven padrão sem banco, com cobertura nova](logs/backend-sem-banco.log)
- [Equipe vinculada pelo responsável](capturas/vinculo-concedido.png)
- [Acesso negado após revogação](capturas/acesso-revogado.png)

O histórico original da reprovação foi mantido no [relatório RF15](../pbi23-rf15/README.md), com referência à revalidação desta task. Os relatórios locais não equivalem a execução remota: a validação no GitHub Actions ainda depende do push/PR.

A [verificação final de limpeza](logs/limpeza.log) encontrou zero usuários/vínculos residuais de QA. O contêiner descartável foi removido e as portas da API/web E2E ficaram livres. O banco de desenvolvimento foi preservado.

## Limites e entrega

Foram exercitados backend, web, Chromium desktop e a suíte automatizada do aplicativo demonstrativo. Não houve validação em dispositivo físico, homologação de outros navegadores ou publicação em produção. O aceite se refere aos requisitos e cenários cobertos nesta regressão. Não permaneceram falhas nos testes finais executados; RF15-QA-01 foi corrigido e revalidado com a expectativa original de bloqueio.
