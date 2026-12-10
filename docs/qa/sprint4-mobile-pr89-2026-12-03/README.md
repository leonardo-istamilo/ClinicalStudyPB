# QA do PR 89 — integração mobile com a API

Rodada **R16**, executada em **03/12/2026**, fuso **America/Sao_Paulo**, na **Sprint 4 (24/11 a 07/12)**. A branch mantém o nome `feature/mobile-sprint3`; a atribuição da execução segue o [cronograma do projeto](../../../releases/release2/README.md).

**Resultado da revisão: alterações necessárias antes do merge.** As suítes existentes passaram, mas três testes adicionais reproduziram defeitos de sessão e de atualização/apresentação de visitas. Nenhum desses defeitos foi corrigido nesta rodada. Este registro preserva os resultados da revisão já executada; o arquivamento das evidências não reexecutou as suítes.

| Referência | Valor |
|---|---|
| PR | [#89 — Feature/mobile sprint3](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/89) |
| Commit revisado | `9afa688732cd83f18dd41eb3f7431143bb1d886d` |
| Referência `main` comparada | `713db144fbeb6fc4303f4889d8e3713f3984a10f` |
| Tasks | 3694, 3695, 3697, 3698, 3858, 3859, 3864, 3865, 4188 e 4196 |
| Alteração de código de produção | Nenhuma |
| Publicação de revisão no GitHub | Não realizada; conector retornou 404. Commit do PR conferido com `git ls-remote`. |

## Resultados e evidências

| Verificação | Aprovados | Falhas/erros | Ignorados | Evidência |
|---|---|---|---|---|
| Mobile Jest existente | **87**, em 13 suítes | 0 | 0 | [Log](logs/mobile-tests.log), [Clover](relatorios/mobile-clover.xml), [LCOV](relatorios/mobile-lcov.info) |
| Regressões adicionais do mobile | 0 | **3 falhas de asserção**, sem erro de inicialização | 0 | [Log](logs/mobile-regressoes.log), [testes preservados](scripts/Review89.regression.test.tsx) |
| Backend Surefire, com PostgreSQL habilitado | **525** | 0 | 0 | [Log completo](logs/backend-postgres.log), [resumo por suíte](relatorios/backend-junit-resumo.json), [JUnit](relatorios/surefire/) |
| Backend Failsafe, concorrência RF11 | **5** | 0 | 0 | [Resumo Failsafe](relatorios/failsafe/failsafe-summary.xml), [JUnit](relatorios/failsafe/) |
| Web Vitest | **401**, em 64 arquivos | 0 | 0 | [Log](logs/web-tests.log) |
| Web `node:test` | **67** | 0 | 0 | [Log](logs/web-tests.log) |
| Web E2E Chromium/API/PostgreSQL | **8** | 0 | 0 | [Log](logs/web-e2e.log), [JUnit e anexos](relatorios/e2e/e2e-junit.xml) |
| Mobile com API real no Expo Web | **9 registros de verificações aprovadas** | **2 registros de defeitos reproduzidos** | — | [Log](logs/mobile-api-real.log), [11 registros originais](relatorios/mobile-api-real.json) |
| Lint e TypeScript mobile | Aprovados | 0 erros | — | [Resumo da execução](relatorios/resumo-execucao.json); [ESLint adicional em src/testes](logs/mobile-eslint-src-tests.log) com 2 avisos |
| Lint, TypeScript, build e tipos E2E web | Aprovados | 0 erros | — | [Resumo](relatorios/resumo-execucao.json), [build](logs/web-build.log), [preparação E2E](logs/web-e2e.log) |
| Bundles Android, iOS/Hermes e Web | Gerados | 0 na execução final | — | [Exportação completa](logs/mobile-export-todas-plataformas.log), [exportação web](logs/mobile-export-web.log) |

As contagens Surefire e Failsafe são conjuntos distintos. Os 87 testes existentes não incluem as três regressões adicionais. Os registros do exercício com API real agrupam vários passos e não devem ser somados aos métodos Jest como se fossem a mesma medida.

Cobertura de **linhas**: **89,52% no mobile** e **93,69% no backend**. O gate Maven foi aprovado. Os contadores originais estão em [Clover](relatorios/mobile-clover.xml) e [JaCoCo XML](relatorios/backend-jacoco.xml), também disponível em [CSV](relatorios/backend-jacoco.csv). A cobertura não representa validação nativa de SecureStore.

O `mvn verify` padrão também passou: **484 aprovados e 30 ignorados**, de 514 testes reportados. Essa execução está no [log separado](logs/backend-verify.log); a execução PostgreSQL acima habilitou os testes de banco e terminou sem ignorados. Não somar as duas execuções.

## Escopo por task

| Task | Resultado observado |
|---|---|
| 3694 | Contrato do Swagger conferido; login real do participante do DataSeeder e preflight CORS aprovados. URL e orientação sobre celular físico constam no README mobile; contrato anotado na documentação local vinculada ao PBI. Não houve atualização do Azure nesta revisão. |
| 3695 | Cliente HTTP e serviço tipado exercitados; login real e tratamento de 400/401 aprovados. |
| 3697 | Restauração, expiração local, proteção sem sessão e logout aprovados nos testes existentes; **401 durante uso mantém a sessão (MOB89-QA-01)**. Persistência nativa validada somente com mocks. |
| 3698 | `npm run test:ci` aprovado com login por API simulada, sucesso, credenciais inválidas, campos vazios e logout. |
| 3858 / 3859 | Meus Estudos consulta a API; estados de carregamento, vazio, falha e retry cobertos em Jest. Lista e vazio também exercitados com API real. |
| 3864 / 3865 | Próximas visitas, histórico, situações e falhas cobertos; **retorno à aba mantém informações antigas (MOB89-QA-02)**. |
| 4188 | Confirmação e solicitação de reagendamento persistidas pela API, com feedback; **solicitação no histórico fica sem situação exibida (MOB89-QA-03)**. Aceite completo permanece pendente. |
| 4196 | Diálogo, justificativa opcional, envio e feedback cobertos em Jest; solicitação real, aprovação pela equipe e atualização da participação exercitadas no Expo Web. |

## Defeitos reproduzidos

### MOB89-QA-01 — sessão mantida após 401 durante o uso

**Prioridade P2.** Após autenticar, desativar o usuário no banco de QA e provocar nova consulta protegida. A API retorna 401 e o app mostra a mensagem de autenticação, mas conserva o token no `sessionStorage` e permanece em `/studies`. O tratamento de 401 na restauração inicial não cobre as requisições feitas durante o uso.

- Esperado: invalidar a sessão, remover o token e retornar ao login.
- Obtido no teste adicional: esperado `anonymous`, recebido `authenticated`.
- Evidência: [primeira falha Jest](logs/mobile-regressoes.log), registro correspondente no [exercício com API real](relatorios/mobile-api-real.json).
- Referência: [apiClient.ts, linha 50](../../../mobile/src/services/apiClient.ts#L50), [AuthContext.tsx](../../../mobile/src/auth/AuthContext.tsx).

### MOB89-QA-02 — visitas desatualizadas ao retornar à aba

**Prioridade P2.** Solicitar reagendamento como participante, aprovar pela API como coordenador e alternar Meus Estudos → Minhas Visitas. A consulta de visitas depende de montagem/token, sem atualização por foco. A tela mantém a situação pendente e a data anterior; recarregar passa a mostrar a aprovação.

- Esperado: consultar a situação atual ao retornar à tela.
- Obtido no teste adicional: duas consultas esperadas, apenas uma realizada após o novo foco.
- Evidência: [segunda falha Jest](logs/mobile-regressoes.log), [log do exercício real](logs/mobile-api-real.log) e [asserções do roteiro](scripts/originais/review89-smoke.cjs.txt).
- Referência: [visits.tsx, efeito a partir da linha 182](../../../mobile/src/app/%28participant%29/visits.tsx#L182).

### MOB89-QA-03 — situação da solicitação omitida no histórico

**Prioridade P2.** Quando o horário original da visita vence, o backend coloca a visita em `history`. O mobile associa solicitações de reagendamento somente a `upcoming`; o histórico recebe as visitas sem essa informação e sem apresentação da situação da solicitação.

- Esperado: manter a solicitação e sua situação consultáveis após o horário original, sem habilitar ações inválidas para visitas passadas.
- Obtido no teste adicional: texto `Reagendamento: Pendente.` ausente, embora a API simulada retorne a solicitação.
- Evidência: [terceira falha Jest](logs/mobile-regressoes.log), [caso de reprodução](scripts/Review89.regression.test.tsx).
- Referência: [visits.tsx, linha 97](../../../mobile/src/app/%28participant%29/visits.tsx#L97) e renderização do histórico na linha 248.

Esta terceira reprodução usa `fetch` simulado; não foi executado um cenário temporal equivalente no navegador com API real.

## Ambiente, alcance e capturas

Execução local em Windows/PowerShell, Java 21, Maven, React Native/Expo SDK 58, Jest e Chromium/Playwright. O Docker não estava iniciado; foi criado um **PostgreSQL 18 temporário**, separado do serviço de desenvolvimento, na porta de loopback **55432**, banco `clinicalstudypb_qa`. Os dados eram fictícios. A versão PostgreSQL desta rodada difere da imagem PostgreSQL 16 configurada no CI.

O exercício mobile usou viewport de **390 × 844**, locale `pt-BR`, timezone `America/Sao_Paulo`, API em `127.0.0.1:18081` e Expo em `localhost:18082`. Validou Swagger, CORS, usuário `participante@clinicalstudypb.local` do DataSeeder, erros de login, proteção, restauração, estudos, visitas, confirmação, reagendamento, retirada processada pela equipe e logout/voltar.

O Expo registrou `Unexpected text node` em componentes de ações. Para continuar o exercício, o roteiro manteve o aviso de desenvolvimento visível e desabilitou somente a interceptação de cliques por `#error-toast`. A intervenção está preservada no roteiro e deve ser considerada ao interpretar o exercício. Não foi corrigido o componente.

A [captura mobile disponível](capturas/mobile-estudos-aviso-expo.png) mostra **Meus Estudos e o aviso do Expo**. Apesar do nome original `review89-stale-visits.png`, ela **não captura a situação do reagendamento**; o arquivo foi nomeado conforme o conteúdo ao ser arquivado. A comprovação dos defeitos usa os logs e as asserções, não essa imagem.

As capturas da regressão web estão em [relatorios/e2e/](relatorios/e2e/), incluindo situações REALIZADA/AUSENTE/CANCELADA, concessão/revogação de vínculo, retirada persistida, bloqueio de novo agendamento, histórico e conflito 409. Em 10/12/2026, nove anexos receberam nomes menores para compatibilidade com Windows, preservando integralmente as imagens. O [mapa de caminhos e hashes](../r2-final/path-map.json) registra os nomes anteriores e atuais; referências JUnit e o manifesto foram atualizados.

**Execução nativa Android/iOS pendente:** não havia dispositivo/emulador conectado ao ADB. Os bundles foram gerados; o armazenamento nativo SecureStore e a navegação em dispositivo não foram exercitados.

## Comandos e reprodução

Suítes existentes, nas respectivas pastas:

```powershell
# mobile/
npm ci --no-audit --no-fund
npm run test:ci -- --runInBand
npm run lint -- --no-cache
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\expo.cmd export --platform all --output-dir ../backend/target/review89-all-platforms

# backend/ — com banco descartável de QA em 127.0.0.1:55432
$env:RUN_RF12_DB_TESTS='true'
$env:RUN_RF14_DB_TESTS='true'
$env:RUN_RF15_DB_TESTS='true'
$env:RUN_RF16_DB_TESTS='true'
$env:DB_URL='jdbc:postgresql://127.0.0.1:55432/clinicalstudypb_qa'
$env:DB_USER='qa'
$env:DB_PASSWORD='qa'
mvn -B -Ppostgres-it verify

# web/
npm run lint
npm test
npm run build
npm run test:e2e:types
npm run test:e2e
```

As primeiras tentativas encontraram instalação local sem `expo-secure-store` e restrições do sandbox a cache/subprocessos. A instalação pelo lockfile e a execução com acesso apropriado ao ambiente resolveram os bloqueios. O [log inicial web](logs/web-tentativa-sandbox.log) foi mantido como diagnóstico, separado dos resultados finais aprovados. O [ESLint adicional](logs/mobile-eslint-src-tests.log) registra dois avisos em testes; o comando final padrão do Expo terminou com código 0, conforme o resumo preservado.

Os três testes adicionais estão arquivados fora da descoberta normal do Jest. Para reproduzi-los no commit revisado, a partir da raiz, copie temporariamente `scripts/Review89.regression.test.tsx` desta pasta para `mobile/__tests__/Review89.regression.test.tsx` e execute:

```powershell
# mobile/
.\node_modules\.bin\jest.cmd --ci --runInBand --runTestsByPath __tests__/Review89.regression.test.tsx
```

O resultado esperado **no commit revisado** é código 1 com três falhas de asserção. Remova a cópia temporária após a execução; correções futuras devem conservar as expectativas e passar nos três cenários.

Para repetir o exercício no navegador, use um banco QA descartável já migrado e **sem vínculos do usuário participante** no início. Inicie a API na porta 18081 com DataSeeder habilitado, `SEED_PASSWORD=Senha@123` e `CORS_ORIGINS=http://localhost:18082,http://127.0.0.1:18082`; inicie Expo na porta 18082 com `EXPO_PUBLIC_API_URL=http://127.0.0.1:18081`. O roteiro prepara massa fictícia no banco QA e mantém seus registros para a inspeção posterior. Após instalar as dependências de `web/` e Chromium, execute da raiz:

```powershell
node docs/qa/sprint4-mobile-pr89-2026-12-03/scripts/review89-smoke.cjs
```

O [roteiro original](scripts/originais/review89-smoke.cjs.txt) é uma cópia sem alteração da execução. Na [versão executável arquivada](scripts/review89-smoke.cjs), somente os imports e o destino dos novos artefatos foram adaptados à pasta de QA; as asserções foram preservadas. Novos resultados serão gravados em `reexecucao/`, ou no diretório indicado por `QA_OUTPUT_DIR`, sem substituir os logs desta rodada. A versão adaptada recebeu verificação de sintaxe, sem nova execução do fluxo.

## Preservação e limpeza

O [manifesto SHA-256](relatorios/manifesto-sha256.json) registra os arquivos arquivados, suas origens e transformações. Logs foram convertidos para UTF-8 sem ANSI; trechos JWT foram removidos. Nos XML JUnit Maven foram omitidos `properties`, `system-out` e `system-err`; contagens, nomes de casos e resultados foram preservados. A saída detalhada continua nos logs normalizados.

A [verificação do arquivamento](relatorios/verificacao-arquivamento.json) conferiu hashes, links locais, anexos JUnit, contagens e preservação das células de sprints anteriores. Os arquivos de evidência não estão excluídos pelas regras do Git.

Não foram versionados o banco temporário, caches npm, dependências, bundles ou binários. API, Expo, workers de exportação e PostgreSQL temporário foram encerrados ao final da revisão. O cluster descartável permanece desligado em `backend/target/`; não foi declarada remoção individual de toda a massa do exercício mobile. Nenhum resultado de CI remoto foi atribuído a esta execução local.

O índice [Histórico de testes por sprint](../README.md) registra R16 na coluna Sprint 4, preservando resultados anteriores e as três reprovações abertas.
