# Release 2 — QA após o PR #93 (R21)

Rodada de **10/12/2026**, fuso `America/Sao_Paulo`, branch `fix/release2-quality-devops`, base `5e6dcf3efc28b812bfca35b5a3ff8224c9f0a7b1`. Inclui as alterações locais descritas abaixo. O PR #93 está integrado; o SHA remoto de `main` foi conferido antes dos testes. As instruções recebidas foram tratadas como escopo de QA/DevOps, sem novas funcionalidades de negócio.

## Ambiente e isolamento

Windows/PowerShell, Java 21, Node 26.13.0, npm 11.20.0, PostgreSQL 18 local temporário na porta `55432`, banco `clinicalstudypb_qa`. A CI usa Node 24 e PostgreSQL 16. Docker Desktop estava parado; não se usou o banco de desenvolvimento. O banco desta rodada fica em `backend/target/r2-pg`; não executar `mvn clean` enquanto ele estiver ativo.

Chromium Playwright com build web, API Spring Boot e PostgreSQL reais, sem simular respostas HTTP. API em `127.0.0.1:18080`, web em `127.0.0.1:4173`. Fixtures com UUIDs, contas fictícias e limpeza limitada aos próprios IDs. O teste V22 usa um schema exclusivo, migra até V21, insere histórico, migra até V22 e remove somente esse schema.

Android físico: Samsung Galaxy A54 (`SM_A546E`), Android 16/API 36, Expo Go 58.0.5, app 1.0.0/SDK 58. Conexão ADB por Wi-Fi; portas 8081/18080 redirecionadas. O aparelho usa `America/Fortaleza`; a web usa `America/Sao_Paulo`. Não se instalou APK de produção assinado.

## Resultados

| Validação | Resultado e fonte |
|---|---|
| Backend Surefire | 536 testes, zero falhas/erros/ignorados; [log](logs/backend-final-2.log), [JUnit](surefire/) |
| Backend Failsafe | 7 testes, zero falhas/erros/ignorados; 6 inclusões/concorrência e 1 upgrade V22; [log](logs/backend-final-2.log), [JUnit](failsafe/) |
| Total backend | **543 aprovados**. Base original: 533 Surefire + 6 Failsafe = 539; foram acrescentados 3 testes de negócio e 1 migration |
| Web | **531 aprovados**: 464 Vitest + 67 Node; [npm test](logs/web-npm-test-final.log) |
| Mobile Jest | **98 aprovados em 14 suítes**; [log](logs/mobile-final.log) |
| Lint/tipos/build | Web lint, `npm run build`, tipos E2E, Expo lint offline e TypeScript mobile aprovados; [logs](logs/) |
| JaCoCo geral | **1.312/1.362 linhas, 96,33%**; [CSV](jacoco.csv) |
| Serviços de negócio | **814/856 linhas, 95,09%**; todos os **22 serviços** acima de 80%; mínimo individual: `EligibilityEvaluationService`, 80,70%; [resumo](summary.json) |
| Android físico | **4 cenários distintos aprovados**, 24 verificações com capturas; confirmação/reagendamento na segunda rodada e retirada/isolamento no reteste; [resumo](android-summary.json), [JUnit do reteste](android-retest.xml), [log](logs/android-withdrawal-isolation.log) |
| E2E web | **14 aprovados, zero falhas, 1 ignorado** (caso exclusivamente Android, executado e aprovado separadamente); [log](logs/e2e-web-final.log), [JUnit](e2e-web.xml) |
| CI do merge #93 | **5/5 jobs aprovados**, commit `5e6dcf3`; [snapshot](ci-base.json), [run](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/48548391780) |

Não somar as reexecuções focadas como testes novos. O [resumo estruturado](summary.json) mantém Surefire e Failsafe separados. Sem os opt-ins de banco, o job backend executa 493 testes e ignora 32 (525 registros JUnit), com gate agregado aprovado; a regressão completa acima habilita os opt-ins e não tem ignorados.

## Aceite funcional exercitado

- RF21 no navegador: estudo com dados → vazio → com dados, ocupação de 1/5 (20%), quatro vagas, atualização de visita e comparação com RF22. Pesquisador sem vínculo não consegue consultar o estudo. [Cenário](../../../web/e2e/dashboard.spec.ts).
- Paginação RF21/RF22: 103 estudos autorizados, resposta em duas páginas reais, seleção de um estudo que fica após a primeira página em ambos os seletores. A fixture remove os 101 estudos adicionais ao terminar.
- RF11/RF21/RF22: última vaga com 2/8/16 chamadas, duplicidade do mesmo candidato, estudo lotado e retirada que não reabre vaga. O caso RF20 compara também a ocupação de 100% após a retirada e o relatório com zero ativos/uma retirada.
- RF16/RF20: requisições simultâneas criam um único pedido; retirada direta concorre com aprovação sem duplicar o cancelamento. Rejeição preserva participação/agenda e permite novo pedido com ID diferente; o histórico anterior permanece. [Teste com PostgreSQL](../../../backend/src/test/java/br/edu/uepb/clinicalstudypb/candidate/ParticipantWithdrawalHttpPersistenceTest.java).
- V22: upgrade de base V21 com pedido pendente de participante já retirado transforma esse pedido em `EFETIVADA`, preservando autor/data da retirada. Rejeição histórica é preservada; reenvio é permitido; segundo pendente recebe SQLState `23505`; reaplicar a migration é idempotente. [Teste](../../../backend/src/test/java/br/edu/uepb/clinicalstudypb/candidate/V22MigrationIT.java), [reexecução focada](logs/migration-v22-focused.log).
- Android: confirmação/reautenticação, reagendamentos com aprovação e rejeição, retirada com rejeição/reenvio/efetivação, histórico e isolamento A → B → A são executados pelo mesmo roteiro E2E quando `QA_ANDROID=1`.

## Correções de qualidade

O Vite tentava empacotar módulos nativos da configuração no Windows. Os comandos normais `dev`, `preview`, `build` e `test` agora usam `--configLoader runner`, como o executor E2E já fazia. `npm test` e `npm run build` foram reexecutados diretamente.

`PlannedVisitService` estava abaixo de 80% por classe. Três testes cobrem atualização com ordem omitida, conflito com outra visita e recusa de visita fora do estudo. A classe passou a 88,10%. O gate JaCoCo agora exige 80% **em cada `*Service` no perfil `postgres-it`**, além do gate agregado. Esse perfil roda no job PostgreSQL, com todos os testes de persistência habilitados. O job sem banco mantém o gate agregado: serviços cuja cobertura depende da integração não são avaliados com uma suíte incompleta. [Gate por serviço](logs/backend-class-gate.log), [gate sem banco](logs/backend-no-db-gate-final.log). Um experimento com limite temporário de 99% falhou como esperado e identificou classes específicas, comprovando que a regra é aplicada; não é uma reprovação da candidata com limite de 80%. [Experimento negativo](logs/gate-negative-expected.log).

O dump da interface Android tem até três tentativas exclusivamente para encerramento transitório com código 137. Falhas de asserção e demais erros continuam falhando; os testes Playwright mantêm `retries: 0`, um worker e limites por cenário. Ações/respostas têm limite de 15 s e navegação de 30 s para evitar aguardar todo o limite de um cenário Android quando a web não responde. Não foram elevados timeouts para ocultar falhas.

O workflow mantém cinco jobs. O backend sempre executa Maven, sem o desvio legado que aceitava ausência de `pom.xml`; ausência de relatório JaCoCo falha na publicação. O job web verifica caminhos com `python3 ../scripts/check-qa-paths.py`.

## Dependências e risco residual

Foram consultados os advisories e a árvore instalada. Não se executou `npm audit fix --force`, downgrade de SDK nem atualização geral. Alterações limitadas aos lockfiles, respeitando as faixas existentes:

| Dependência | Antes → depois | Motivo |
|---|---|---|
| `cross-spawn` web/mobile | 7.0.6 → 7.1.2 | Injeção de comandos/argumentos no Windows |
| `ws` mobile, ramo 8 | 8.22.0 → 8.23.2 | Exaustão de memória no servidor WebSocket de desenvolvimento |
| `ws` mobile, ramo 7 | 7.5.13 → 7.5.15 | Mesma vulnerabilidade, preservando a versão principal |
| `node-forge` mobile | 1.4.0 → 1.4.4 | Correções criptográficas na cadeia de ferramentas Expo |

Audit web: **12 → 11** alertas (críticos **1 → 0**; 9 moderados/2 altos restantes). Audit mobile: **36 → 33** (críticos **1 → 0**; altos **4 → 2**; 31 moderados restantes). Alertas incluem pacotes dependentes, não representam necessariamente vulnerabilidades independentes. [Antes/depois web](audit-web-after.json), [antes/depois mobile](audit-mobile-after.json).

Os dois altos da web pertencem a `react-router`/`react-router-dom`, em caminhos Framework/SSR e desserialização que esta SPA Vite não usa. Mantidos nesta rodada, reavaliar antes de adotar SSR. Fontes: [SSR](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f), [desserialização](https://github.com/advisories/GHSA-qhgm-jj2j-75wj).

Os dois altos mobile são `zod` e seu dependente `@expo/cli`. A CLI exige Zod `^3.25.76`; a correção publicada é 4.6.6. `npm update zod` não alterou essa faixa. Não se forçou um salto incompatível. Nesta rodada a CLI recebe configuração local confiável e o Metro escuta somente em localhost. Reavaliar ao atualizar a CLI/SDK ou permitir entradas externas não confiáveis. [Advisory](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5).

Moderados restantes: ferramentas de lint/build/teste (`minimatch`, `glob`, `terser`, `uuid` e dependentes); entradas da rodada são arquivos locais confiáveis. Mantidos para evitar alterações incompatíveis ou downgrades sugeridos pelo audit. O audit continua retornando código 1: **não há alegação de árvore livre de vulnerabilidades**.

## Evidências, ambiente e limpeza

Nove imagens históricas com caminhos absolutos de até 251 caracteres foram renomeadas. Conteúdo binário e SHA-256 permanecem iguais. [Mapa completo](path-map.json). Referências JUnit foram ajustadas; o manifesto R16 teve apenas os caminhos e hashes dos XML modificados recalculados, preservando origem/hash da origem e resultados originais. As outras campanhas históricas permanecem preservadas.

O verificador de caminhos impõe no máximo 180 caracteres relativos, reservando espaço para o diretório do checkout Windows. A nova campanha usa `docs/qa/r2-final/` e nomes curtos para capturas/relatórios.

O [manifesto desta rodada](manifest.json) registra tamanho e SHA-256 dos arquivos arquivados. Os [24 passos Android](android-summary.json) vinculam cada fase às suas capturas; o [painel web real](web/painel-api-real.png) também foi capturado.

Removidos apenas o `package-lock.json` vazio da raiz (não há `package.json` nessa raiz) e o comando mobile `reset-project`, que apontava para um script inexistente. Snapshots históricos, fixtures, logs e scripts de teste foram preservados. Revisão de obsolescência conservadora, sem alegar que todo arquivo sem importação é descartável.

O `.env.example` da raiz deixou de ser vazio e documenta Compose/variáveis de processo do backend. O exemplo mobile explica `adb reverse` e que variáveis públicas não podem conter segredos. Nenhum `.env.local` do usuário foi alterado. A identificação Expo foi padronizada em `ClinicalStudyPB`, slug/scheme `clinicalstudypb`; não foi criado novo identificador de loja nem aplicado um build assinado.

## Ocorrências preservadas

1. Inicialmente web test/build falharam ao empacotar a configuração nativa. A correção com `runner` foi validada pelos comandos normais.
2. As primeiras versões dos testes adicionais tiveram seletores/texto e navegação de sessão incorretos. Foram corrigidos no executor, sem alterar comportamento de negócio. [Log](logs/e2e-expanded.log).
3. A primeira rodada física confirmou presença/reautenticação, mas falhou no dump Android com código 137. Uma leitura de interface concorrente foi retirada da condução do reteste. O empacotamento Maven também foi iniciado enquanto os E2E usavam o JAR, causando bloqueio e erros na API; essa sequência foi interrompida e corrigida. [Log](logs/e2e-android.log), [artefatos da tentativa](attempt-1/), [falha de empacotamento](logs/backend-final.log). Esses resultados não contam como aprovação.
4. Na segunda rodada física, #4202 e #4189 passaram. Um build web normal executado em paralelo substituiu a configuração da API de QA pela porta 8080 e interrompeu RF20 no login da web. O build de QA foi refeito e os cenários restantes foram reexecutados sem builds concorrentes. [Log interrompido](logs/e2e-final.log), [artefatos preservados](attempt-2/), [reteste](logs/android-withdrawal-isolation.log).
5. `expo lint` inicialmente aguardou rede; em modo offline terminou com sucesso. O ESLint direto sobre toda a pasta acusa um script CJS fora do escopo padrão do Expo; o aceite usa `expo lint`, igual à CI. Avisos não foram ocultados.

## Reprodução e fechamento

```powershell
# Banco exclusivo: Docker, quando disponível
docker compose -f docker-compose.qa.yml up -d --wait
# Alternativa desta rodada: PostgreSQL 18 local, porta 55432, usuário qa.
$env:RUN_RF12_DB_TESTS='true'; $env:RUN_RF14_DB_TESTS='true'
$env:RUN_RF15_DB_TESTS='true'; $env:RUN_RF16_DB_TESTS='true'
$env:DB_URL='jdbc:postgresql://127.0.0.1:55432/clinicalstudypb_qa'
$env:DB_USER='qa'; $env:DB_PASSWORD='qa'
mvn -B -f backend/pom.xml -Ppostgres-it verify
# Executar os E2E somente depois que o empacotamento terminar.
```

Web: `npm ci`, `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`. Mobile: `npm ci`, `npm run test:ci -- --runInBand`, `npm run lint`, `npx --no-install tsc --noEmit`.

Para Android, parear/conectar por `adb pair`/`adb connect`, definir `QA_ANDROID=1`, `QA_ANDROID_SERIAL`, `QA_ADB`, `QA_ANDROID_TIME_ZONE` com o fuso real do aparelho, manter tela desbloqueada e iniciar Metro com `EXPO_PUBLIC_API_URL=http://127.0.0.1:18080`. Redirecionar 8081/18080 via ADB. No Windows desta rodada, `NODE_OPTIONS=--dns-result-order=ipv4first` resolve o acesso ao Metro via loopback. Abrir `exp://127.0.0.1:8081` e executar `npm run test:e2e` em web. Não executar outro `uiautomator dump` em paralelo.

A CI aprovada refere-se ao merge #93. **As alterações desta branch precisam de CI própria após publicação e integração.** O merge posterior da documentação também exige nova conferência do SHA/run. A publicação final permanece sob responsabilidade de Antonio; este relatório não declara encerramento remoto da release antes desses passos. Traces/vídeos brutos das tentativas ficaram em `backend/target/r2-raw-failures`; capturas, resultados e logs foram preservados neste relatório sem incluir tokens dos traces.
