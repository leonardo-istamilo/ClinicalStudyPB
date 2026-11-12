# QA — pendências da Sprint 2 verificadas na Sprint 3

Execução em **12/11/2026**, fuso de referência **America/Sao_Paulo**. Código-base: `0a76f1687efea4fedf2e1cf45730b8ded19177f0`, acrescido das alterações desta entrega. Foram usados somente dados fictícios. Correções e evidências commitadas na branch `tests/3920-pendencias-de-QA-sprint2`; publicação via push ainda pendente.

Commits de implementação: `0868db4` (3640, concorrência), `40e6f5c` (3602, API/componentes) e `ae20801` (3705, mobile). As evidências estão no commit de documentação que acompanha essas alterações.

## Resultado por task

| Task | Resultado | Evidência |
| --- | --- | --- |
| 3705 | QA executado em Android real emulado; listas, estados, retry, abas e saída aprovados. Dois defeitos registrados em Issues e corrigidos localmente. | [Resultado estruturado](android-results.json), [capturas](capturas), [Issues](issues/github-issues.json) |
| 3602 | API de visitas previstas verificada por perfil; testes de componentes web adicionados e executados. Nenhum defeito funcional adicional reproduzido nesse escopo. | [Log web](logs/web-tests.log), [API RF06](relatorios/br.edu.uepb.clinicalstudypb.visit.PlannedVisitApiTest.txt), [resumo backend](logs/backend-verify.log) |
| 3640 | Teste de integração com HTTP, JWT e PostgreSQL reais implementado e executado: limite preservado com 2, 8 e 16 requisições concorrentes. | [Integração](relatorios/br.edu.uepb.clinicalstudypb.candidate.ParticipantInclusionConcurrencyIT.txt), [prova de regressão](logs/backend-mutation.log) |

## 3705 — app nativo e comparação visual

Ambiente instalado para este QA: Android Emulator **37.2.13.0**, AVD **ClinicalStudyPB_QA_API35** (perfil Pixel 5), Android **15 / API 35**, imagem Google APIs x86_64, tela **1080×2340**, densidade **440 dpi**. Aceleração **WHPX** confirmada. SDK em `%LOCALAPPDATA%\Android\Sdk`; Expo **58.0.16**, Expo Go **58.0.5**. Não foi usado navegador para simular o teste nativo.

O Metro ficou restrito a `127.0.0.1:8082`, acessível pelo emulador via `adb reverse`. A primeira tentativa em localhost IPv6 não era alcançável pelo Android; definir `NODE_OPTIONS=--dns-result-order=ipv4first` resolveu. A exposição do Metro na rede local foi recusada pela revisão automática e não foi usada.

| Cenário | Resultado | Captura |
| --- | --- | --- |
| Login demonstrativo | PASS | [01-login](capturas/01-login.png) |
| Meus Estudos — dois estudos fictícios, títulos e situações | PASS | [02-lista](capturas/02-estudos-lista.png) |
| Meus Estudos — carregando; lista oculta | PASS | [03-carregando](capturas/03-estudos-carregando.png) |
| Meus Estudos — vazio | PASS | [04-vazio](capturas/04-estudos-vazio.png) |
| Meus Estudos — erro e botão de nova tentativa | PASS | [05-erro](capturas/05-estudos-erro.png) |
| Nova tentativa em estudos restaura a lista | PASS | Assertiva em `android-results.json` |
| Minhas Visitas — próximas e histórico, nomes, datas e situações | PASS | [06-lista](capturas/06-visitas-lista.png) |
| Minhas Visitas — carregando; duas listas ocultas | PASS | [07-carregando](capturas/07-visitas-carregando.png) |
| Minhas Visitas — vazio | PASS | [08-vazio](capturas/08-visitas-vazio.png) |
| Minhas Visitas — erro e botão de nova tentativa | PASS | [09-erro](capturas/09-visitas-erro.png) |
| Nova tentativa em visitas restaura a lista | PASS | Assertiva em `android-results.json` |
| Abas: estudos → visitas → estudos | PASS | Assertiva em `android-results.json` e capturas 02/06 |
| Sair da conta retorna ao login | PASS | [10-sair](capturas/10-sair.png) |

Comparação com [`docs/prototipos/mobile-participantes`](../../prototipos/mobile-participantes): cores principais (`#07877E`, `#19324A`, `#F5F8FA`), cabeçalho, cards brancos com bordas arredondadas, títulos e situações mantêm o padrão do protótipo. O app usa outra lista fictícia e acrescenta código/descrição. O protótipo HTML contém login, estudos e detalhes; **não contém uma tela separada Minhas Visitas nem os estados loading/empty/error**. Para esses casos, a referência foi a task 3705 e a documentação de campos/estados disponível no mesmo diretório.

Diferenças de escopo registradas: o protótipo coloca a saída no cabeçalho, enquanto o app usa **Sair da conta** no conteúdo; a saída foi exercitada e funcionou. Os cards do app não abrem o detalhe do HTML; detalhes/confirmação de presença não fazem parte das verificações pedidas para as duas telas. A engrenagem flutuante das capturas pertence ao Expo Go, não à interface do produto. Os controles de simulação aparecem apenas em desenvolvimento. Autenticação e dados continuam simulados; este QA não comprova integração mobile/API nem proteção de sessão.

Defeitos confirmados:

- [Issue #65 — carregamento ausente em Minhas Visitas](https://github.com/leonardo-istamilo/ClinicalStudyPB/issues/65): adicionado o estado com indicador/mensagem, controle de simulação e teste de ocultação/restauração das listas. A exigência de loading vem da task 3705, ampliando o escopo anterior da 3703.
- [Issue #66 — placeholders no lugar dos ícones das abas](https://github.com/leonardo-istamilo/ClinicalStudyPB/issues/66): configurados ícones de estudo e calendário com a dependência já instalada. [Antes](capturas/antes-icones-abas.png); depois nas capturas 02/06.

As Issues ficam abertas para revisão e integração das correções. O conector GitHub retornou 404 para este repositório; a abertura foi concluída com a autenticação do Git local, sem gravar credenciais nas evidências.

## 3602 — visitas previstas (RF06)

Matriz efetivamente exercitada por `PlannedVisitApiTest`:

| Perfil | GET visitas/atividades | POST visitas/atividades | PUT visitas/atividades |
| --- | --- | --- | --- |
| PESQUISADOR | 200 | 201 | 200 |
| COORDENADOR | 200 | 403 | 403 |
| ADMIN | 403 | 403 | 403 |
| PARTICIPANTE | 403 | 403 | 403 |
| Sem autenticação | 401 | 401 | 401 |

Foram acrescentados os casos PUT para todos os perfis e os seis caminhos sem autenticação. A suíte cobre também nome inválido (400), ordem duplicada (409) e estudo inexistente (404), além dos testes existentes de serviços e entidades. **São testes de fatia MVC com serviços/repositórios mockados**: comprovam autorização, validação e contrato HTTP nesses casos; não comprovam persistência real de RF06.

Novos testes de componentes web: `VisitForm`, `ActivityForm` e `VisitCard` (12 casos). Cobrem envio válido, obrigatórios, foco/associação de erro, dia zero, números negativos, erro da API, bloqueio do botão durante salvamento, valores de edição, ordenação de atividades sem alterar a entrada, links de escrita do pesquisador, consulta sem ações de escrita e visita sem atividades. Não surgiu defeito funcional adicional de RF06 nessas execuções; não foi aberta Issue artificial para um caso aprovado.

Resultados finais:

- Backend comum: **261 casos, 0 falhas, 0 erros, 3 ignorados**. Os três ignorados pertencem à suíte preexistente `ScheduledVisitRepositoryIntegrationTest`, habilitada separadamente por `RUN_RF12_DB_TESTS`; são de RF12.
- `PlannedVisitApiTest`: **12 casos aprovados**; relatórios dos serviços/entidades de visitas em [relatorios](relatorios).
- Web: **223 testes Vitest aprovados + 59 testes Node aprovados**; lint e build aprovados.
- Mobile: **23 testes de componentes aprovados**, lint e TypeScript aprovados. Dependências/configuração de ESLint adicionadas para tornar o comando de lint existente executável.
- Gate JaCoCo aprovado: **646/669 linhas (96,56%)** no relatório desta execução.

## 3640 — limite sob concorrência

Teste: [`ParticipantInclusionConcurrencyIT`](../../../backend/src/test/java/br/edu/uepb/clinicalstudypb/candidate/ParticipantInclusionConcurrencyIT.java), ativado pelo perfil Maven `postgres-it`/Failsafe. Sobe a aplicação completa em porta aleatória; usa requisições HTTP reais e JWT de coordenador persistido. Não usa `@MockBean`, H2 ou transação externa envolvendo as requisições. Flyway aplica/valida as migrações reais.

Execução local com **PostgreSQL 18.6** em instância exclusiva de teste (`127.0.0.1:55432/clinicalstudypb_qa`). O Docker Desktop estava parado, então foi usado o binário PostgreSQL já instalado. O Flyway emitiu aviso de que sua versão foi testada até PostgreSQL 16; as 14 migrações e os testes passaram no PostgreSQL 18.6. O compose e o job CI novos usam **PostgreSQL 16**; a execução remota do novo job ainda depende de commit/push e não está comprovada neste registro.

| Cenário | Resultado |
| --- | --- |
| Limite 3, duas vagas ocupadas; N=2 | 1×201, 1×409; total persistido 3 |
| Mesmo cenário; N=8 | 1×201, 7×409; total persistido 3 |
| Mesmo cenário; N=16 | 1×201, 15×409; total persistido 3 |
| Mesmo candidato; 8 chamadas e limite 10 | 1×201, 7×409; uma inclusão persistida |
| Estudo já lotado; 8 candidatos distintos | 0×201, 8×409; total persistido 3 |

As threads aguardam uma barreira comum; uma conexão segura a linha do estudo até **todas** as requisições estarem bloqueadas no PostgreSQL (`pg_stat_activity`). Isso torna a disputa observável, mesmo em máquina rápida. As assertivas conferem as respostas, as mensagens de conflito e o número de inclusões após o commit. O cleanup remove somente os registros criados pelo próprio teste; o banco ficou sem estudos/candidatos ao final.

Prova de regressão: o `@Lock(PESSIMISTIC_WRITE)` foi removido **temporariamente**, e os três cenários de última vaga falharam: houve respectivamente 2, 8 e 16 respostas 201 em vez de uma. O arquivo original foi restaurado; a execução final dos cinco testes passou. O log de falha esperada está em [backend-mutation.log](logs/backend-mutation.log).

### Reproduzir com Docker

Na raiz, iniciar o banco de QA dedicado (sem volume persistente):

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
cd backend
mvn -B -Ppostgres-it verify
cd ..
docker compose -f docker-compose.qa.yml down
```

O perfil usa `QA_DB_URL`, `QA_DB_USER` e `QA_DB_PASSWORD` para outro **banco exclusivo de teste**; padrões correspondem ao compose de QA. Não usa as variáveis `DB_*` do banco de desenvolvimento. Se o PostgreSQL estiver indisponível, a execução de integração falha; não ignora os testes silenciosamente. `mvn verify` comum continua executando somente a suíte padrão.

## Repetir o QA Android

O SDK e o AVD permanecem instalados fora do repositório. Para abrir o emulador com janela:

```powershell
& "$env:LOCALAPPDATA/Android/Sdk/emulator/emulator.exe" -avd ClinicalStudyPB_QA_API35
```

Em um terminal, na pasta `mobile`:

```powershell
$env:NODE_OPTIONS='--dns-result-order=ipv4first'
$env:REACT_NATIVE_PACKAGER_HOSTNAME='127.0.0.1'
npm start -- --localhost --port 8082
```

Em outro terminal, na raiz:

```powershell
$qaAdb = "$env:LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe"
& $qaAdb -s emulator-5554 reverse tcp:8082 tcp:8082
& $qaAdb -s emulator-5554 shell am start -W -a android.intent.action.VIEW -d exp://127.0.0.1:8082 host.exp.exponent
# Aguardar o login e fechar eventual apresentação/menu inicial do Expo Go.
python mobile/scripts/qa-participant-android.py --output docs/qa/nova-execucao
```

O roteiro usa `uiautomator` para conferir elementos, `input` para interagir e `screencap` para salvar PNGs diretamente do Android. Registra resultado JSON e falha explícita se uma assertiva não for atendida. Não substitui a inspeção visual das capturas. Os resumos Maven versionados foram reduzidos às linhas de resultados; os relatórios completos são regenerados em `backend/target`.
