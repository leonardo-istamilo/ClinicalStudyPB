# ClinicalStudyPB

Projeto da equipe **TEAM6** em Engenharia de Software II (UEPB, 2026.2). O sistema organiza protocolos, recrutamento e acompanhamento de participantes de estudos clínicos. Usa exclusivamente dados fictícios, sem diagnóstico, decisão clínica automatizada ou finalidade assistencial.

| Perfil | Interface e atribuições |
|---|---|
| Administrador (`ADMIN`) | Web. Gerencia usuários, estudos e equipes. Consulta painel e relatório. |
| Pesquisador (`PESQUISADOR`) | Web. Cria seus estudos, define critérios e visitas previstas e registra resultados fictícios. Consulta o acompanhamento dos seus estudos ou daqueles em que integra a equipe. |
| Coordenador (`COORDENADOR`) | Web. Nos estudos de sua equipe, conduz recrutamento, inclusão, agendamento, situações de visita e retiradas. |
| Participante (`PARTICIPANTE`) | Mobile. Consulta os próprios estudos e visitas, confirma presença e solicita reagendamento ou retirada. |

**Equipe** — Raiff Telecio, Antonio Lins, Alissom Rodrigues, João Gabriel Caetano de Aquino Silva, Leonardo Ferreira e Joaquim Laureano. Os papéis por sprint constam no [histórico das releases](#8-releases-e-handoff).

## 1. Arquitetura

O web React atende os perfis profissionais. O aplicativo Expo atende participantes. Ambos usam a mesma API REST JSON, que autentica com JWT, verifica perfil e vínculo e executa regras nos serviços Spring. A persistência é PostgreSQL via JPA/JDBC, com evolução de esquema pelo Flyway.

```mermaid
flowchart LR
    web["Web profissional"] -->|"REST, JWT"| api["API Spring Boot e Spring Security"]
    app["App Expo do participante"] -->|"REST, JWT"| api
    api --> rules["Serviços e persistência JPA/JDBC"]
    rules --> db[("PostgreSQL")]
    flyway["Flyway V1 a V22"] --> db
```

[Arquitetura detalhada](releases/release2/diagramas/README.md#arquitetura) · [Casos de uso](releases/release2/diagramas/README.md#casos-de-uso) · [Modelo de domínio](releases/release2/diagramas/README.md#modelo-de-domínio) · [Sequências](releases/release2/diagramas/README.md#sequências) · [Organização e padrões](docs/organizacao-e-padroes.md)

## 2. Funcionalidades

### Release 1 — gestão e recrutamento

RF01–RF11 permanecem implementados. Os links apontam para o histórico da entrega e seus exemplos reais de interface.

| RF | Interface | Comportamento | Evidência |
|---|---|---|---|
| RF01 | Web | Administrador cadastra, consulta, atualiza e gerencia a situação de usuários dos quatro perfis. | [Cadastro](releases/release1/imagens/rf01-usuarios-sucesso.png) · [Validação](releases/release1/imagens/rf01-usuarios-validacao.png) |
| RF02 | Web e mobile | Login com e-mail e senha, identificação por JWT e saída local. O login mobile real foi integrado na Release 2. | [Login web](releases/release1/imagens/rf02-login-sucesso.png) · [Falha](releases/release1/imagens/rf02-login-credenciais-invalidas.png) |
| RF03 | Web e mobile | Restringe rotas e ações por perfil e, quando aplicável, por vínculo profissional ou identidade do participante. | [Acesso negado web](releases/release1/imagens/rf03-permissao-negada.png) · [Acesso negado Android](docs/qa/r2-final/android/p08/capturas/03-perfil-profissional-negado.png) |
| RF04 | Web | Administrador e pesquisador cadastram/editam estudos com responsável, datas e limite. O pesquisador cria em seu nome e edita os estudos de que é responsável. | [Estudo](releases/release1/imagens/rf04-estudos-sucesso.png) |
| RF05 | Web | Pesquisador define critérios de inclusão e exclusão. Coordenador consulta conforme vínculo. | [Critérios](releases/release1/imagens/rf05-criterios-sucesso.png) |
| RF06 | Web | Pesquisador define visitas previstas e atividades do protocolo. Coordenador consulta conforme vínculo. | [Visitas](releases/release1/imagens/rf06-visitas-sucesso.png) · [Validação](releases/release1/imagens/rf06-visitas-validacao.png) |
| RF07 | Web | Pesquisador e coordenador autorizados avançam o estado por planejamento, recrutamento, execução e encerramento. | [Transição](releases/release1/imagens/rf07-transicao-sucesso.png) · [Recusa](releases/release1/imagens/rf07-transicao-invalida.png) |
| RF08 | Web | Coordenador cadastra candidatos no estudo. Coordenador e pesquisador autorizados consultam. | [Candidato](releases/release1/imagens/rf08-candidatos-sucesso.png) |
| RF09 | Web | Coordenador informa respostas aos critérios e registra a avaliação. A API calcula o resultado. | [Avaliação](releases/release1/imagens/rf09-elegibilidade-sucesso.png) |
| RF10 | Web | Coordenador registra a decisão de consentimento simulado, de caráter acadêmico. | [Consentimento](releases/release1/imagens/rf10-consentimento-sucesso.png) |
| RF11 | Web | Coordenador inclui candidato com última avaliação elegível, consentimento aceito e vaga disponível. | [Inclusão](releases/release1/imagens/rf11-inclusao-sucesso.png) · [Regra de negócio](releases/release1/imagens/rf11-inclusao-regra-negocio.png) |

### Release 2 — acompanhamento e mobile

RF12–RF22 estão implementados no escopo indicado. A [Release 2](releases/release2/README.md) detalha evidências, limitações e situação do encerramento acadêmico.

| RF | Interface | Comportamento | Evidência |
|---|---|---|---|
| RF12 | Web | Coordenador agenda e atualiza visitas de participantes incluídos, usando as visitas previstas do protocolo. | [Sucesso](docs/qa/sprint3-task3842-rf12/capturas/06-agendamento-sucesso.png) · [Duplicidade](docs/qa/sprint3-task3842-rf12/capturas/08-agendamento-duplicado.png) |
| RF13 | Web | Coordenador registra realização, ausência ou cancelamento. A API preserva o histórico da transição. | [Realização](docs/qa/sprint3-task3868-rf13/capturas/05-rf13-realizacao-sucesso.png) · [Transição recusada](docs/qa/sprint3-task3868-rf13/capturas/12-rf13-transicoes-invalidas.png) |
| RF14 | Web | Pesquisador registra resultado fictício de atividade de visita realizada. Coordenador pode consultar. | [Sucesso](releases/release2/evidencias/revisao/rf14-sucesso.png) · [Validação](releases/release2/evidencias/revisao/rf14-validacao.png) · [QA RF14](docs/qa/pbi22-rf14/README.md) |
| RF15 | Web | Pesquisador e coordenador autorizados consultam o histórico de visitas e avaliações por participante e aplicam filtros na tela. | [Histórico filtrado](releases/release2/evidencias/revisao/rf15-historico.png) · [Regressão de acesso](docs/qa/pbi27-task3871-regressao/README.md) |
| RF16 | Web | Coordenador efetiva retirada, cancela visitas ainda agendadas e preserva o histórico. | [Retirada persistida](docs/qa/pbi24-task3855-rf16/capturas/retirada-persistida.png) · [Conflito 409](docs/qa/pbi24-task3855-rf16/capturas/duplicidade-409.png) |
| RF17 | Mobile | Participante vê os estudos de suas próprias inclusões, com indicação de retirada quando aplicável. | [Meus Estudos](docs/qa/r2-final/android/p01/capturas/01-meus-estudos.png) |
| RF18 | Mobile | Participante consulta próximas visitas e histórico de comparecimento. | [Histórico Android](docs/qa/r2-final/android/p08/capturas/02-visita-no-historico.png) |
| RF19 | Mobile e web | Participante confirma presença ou pede reagendamento. Coordenador decide o pedido pela agenda web. | [Confirmação](docs/qa/r2-final/android/p01/capturas/03-presenca-confirmada.png) · [Decisões web](releases/release2/evidencias/sprint4/rf19-decisoes-web.png) |
| RF20 | Mobile e web | Participante solicita retirada e acompanha o estado. Coordenador decide na lista de participantes. | [Rejeição e reenvio](docs/qa/r2-final/android/p10/capturas/01-rejeitada-com-reenvio.png) · [Efetivação](docs/qa/r2-final/android/p09/capturas/01-retirada-efetivada.png) |
| RF21 | Web | Administrador e profissionais autorizados consultam indicadores, visitas e ocupação por estudo. | [Painel com dados](releases/release2/evidencias/revisao/rf21-dados.png) · [Vazio](releases/release2/evidencias/revisao/rf21-vazio.png) · [E2E R21](docs/qa/r2-final/e2e-web.xml) |
| RF22 | Web | Os mesmos perfis consultam relatório por estudo e usam a impressão do navegador. | [Interface](releases/release2/evidencias/revisao/rf22-relatorio.png) · [Impressão](releases/release2/evidencias/sprint4/rf22-impressao-com-dados.pdf) · [Vazio](releases/release2/evidencias/sprint4/rf22-impressao-vazio.pdf) |

| Web · agendamento concluído | Web · agendamento duplicado | Android · presença confirmada |
|---|---|---|
| <a href="docs/qa/sprint3-task3842-rf12/capturas/06-agendamento-sucesso.png"><img src="docs/qa/sprint3-task3842-rf12/capturas/06-agendamento-sucesso.png" width="330" alt="Mensagem de sucesso e visita na lista de agendamentos"></a> | <a href="docs/qa/sprint3-task3842-rf12/capturas/08-agendamento-duplicado.png"><img src="docs/qa/sprint3-task3842-rf12/capturas/08-agendamento-duplicado.png" width="310" alt="Formulário sinaliza que o participante já tem agendamento para a visita"></a> | <a href="docs/qa/r2-final/android/p01/capturas/03-presenca-confirmada.png"><img src="docs/qa/r2-final/android/p01/capturas/03-presenca-confirmada.png" width="145" alt="Tela Minhas Visitas no Galaxy A54 com presença confirmada"></a> |

[Perfil profissional bloqueado no app](docs/qa/r2-final/android/p08/capturas/03-perfil-profissional-negado.png)

## 3. Stack e pré-requisitos

| Camada | Versões e configuração |
|---|---|
| Backend | Java **21** (`pom.xml`), Spring Boot **3.3.5**, Spring Security/Data JPA gerenciados pelo Boot, PostgreSQL JDBC **42.7.14**, JJWT **0.11.5**, springdoc **2.6.0**. Maven instalado na máquina e disponível no PATH. |
| Web | React **19.3.1**, TypeScript **5.9.3**, Vite **8.3.4**, React Router DOM **7.18.4**, Tailwind CSS **4.3.3**, ESLint **10.13.0**, conforme lockfile. |
| Mobile | Expo **58.0.16** (SDK 58), React Native **0.88.0**, React **19.3.0**, Expo Router **58.0.24**, SecureStore **58.0.3**, TypeScript **6.0.3**, conforme lockfile. |
| Testes | JUnit/Mockito gerenciados pelo Boot, Failsafe **3.2.5**, JaCoCo **0.8.12**, Vitest **5.0.5**, `node:test`, Playwright **1.65.1**, Jest **30.5.2** (mobile). |
| Execução | Git, Java 21, Maven, Node **24** (referência de `web/.nvmrc` e CI, use patch recente da série, no mínimo 24.3 para Expo/RN), npm com `npm ci`, Docker com Compose v2, Expo Go compatível com SDK 58 e Android Studio/SDK/ADB para emulador ou depuração. |
| Banco e QA | Compose dev/QA e CI usam `postgres:16-alpine`. R21 usou PostgreSQL **18**, Java **21**, Node **26.13.0**, npm **11.20.0**, Windows e Android 16 com Expo Go **58.0.5**. |

Veja o [pom](backend/pom.xml), [lockfile web](web/package-lock.json), [lockfile mobile](mobile/package-lock.json), [Compose dev](docker-compose.yml), [Compose QA](docker-compose.qa.yml) e [CI](.github/workflows/ci.yml).

## 4. Instalação e execução local

<a name="51-verificar-os-pré-requisitos"></a>

### Pré-requisitos e clone

Clone com acesso ao repositório e confira `java -version`, `mvn -version`, `node -v`, `npm -v` e `docker compose version`. No Windows, há o [verificador de pré-requisitos](scripts/verificar-prerequisitos.ps1).

```powershell
git clone https://github.com/leonardo-istamilo/ClinicalStudyPB.git
cd ClinicalStudyPB
Copy-Item .env.example .env
Copy-Item web/.env.example web/.env.local
Copy-Item mobile/.env.example mobile/.env.local
docker compose up -d --wait
```

No Linux, use `cp` no lugar de `Copy-Item`. O `.env` da raiz fornece variáveis ao Compose. O Spring lê variáveis do processo e tem defaults locais em [application.yml](backend/src/main/resources/application.yml). Para customizar, configure no terminal `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS` e `SEED_ENABLED` conforme o ambiente. Use `$env:NOME='valor'` em PowerShell e `export NOME='valor'` em shell POSIX. O exemplo usa credenciais locais fictícias. Para os clientes, `VITE_*` e `EXPO_PUBLIC_*` são públicas e devem conter apenas configuração sem segredos.

1. **Banco.** Compose expõe PostgreSQL em `localhost:5433`, banco `clinicalstudypb`, usuário/senha de desenvolvimento `clinical`. O Compose QA separado usa `127.0.0.1:55432`, banco `clinicalstudypb_qa` e usuário/senha fictícios `qa`.
2. **API.** Na raiz, em outro terminal, execute `mvn -f backend/pom.xml spring-boot:run`. Aguarde a porta `8080`. O Flyway aplica V1–V22 e o seed cria quatro usuários se os e-mails ainda não existirem. O seed cria contas, então prepare um estudo e as inclusões para a demonstração.
3. **Web.** Em `web/`, execute `npm ci` e `npm run dev`. Abra `http://localhost:5173/login`. `VITE_API_BASE_URL=http://localhost:8080` aponta para a API dev.
4. **Mobile.** Em `mobile/`, execute `npm ci` e configure `EXPO_PUBLIC_API_URL` antes de iniciar o Metro. Use `npm run android` com o AVD aberto, `npm start -- --lan` para Expo Go na rede local ou `npm run web` para Expo Web. Veja o [roteiro Android e ADB](mobile/README.md#android-e-adb).

| Onde roda o cliente | API dev na porta 8080 | Observação |
|---|---|---|
| Navegador no computador | `http://localhost:8080` | Use exatamente a origem cadastrada no CORS para abrir o cliente. Expo Web normalmente usa `http://localhost:8081`. |
| Emulador Android | `http://10.0.2.2:8080` | Alias do Android Emulator para a máquina hospedeira. |
| Telefone na mesma rede | `http://IP_DO_COMPUTADOR:8080` | Use IP real da máquina, API acessível pela rede e libere a porta no firewall local. |
| Android com `adb reverse` | `http://127.0.0.1:8080` | Redirecione API e Metro. R21 fez isso com API em `18080` e Metro em `8081`. |

**Contas fictícias**, com a senha padrão `Senha@123`, salvo configuração de `SEED_PASSWORD` antes da criação:

| Perfil | E-mail |
|---|---|
| Administrador | `admin@clinicalstudypb.local` |
| Pesquisador | `pesquisador@clinicalstudypb.local` |
| Coordenador | `coordenador@clinicalstudypb.local` |
| Participante | `participante@clinicalstudypb.local` |

Se a API falhar ao iniciar, confira o healthcheck do banco, a porta e as variáveis da conexão. Se a requisição falhar no navegador, confira URL, portas e a origem exata em `CORS_ORIGINS`. Ao trocar URL da API no mobile, reinicie Metro com `npm start -- --clear`. Na web, F5 encerra a sessão mantida em memória. Se o coordenador não vê o estudo, revise **Equipe**. Se o app está vazio após o login, confira o vínculo da inclusão conforme o roteiro.

## 5. Demonstração reproduzível

1. Entre na web como pesquisador. Em **Estudos clínicos**, crie um estudo fictício com responsável da conta atual, datas coerentes e limite maior que zero. Em **Equipe**, adicione o e-mail do coordenador. Cadastre critérios, uma visita prevista e uma atividade. Avance o estudo para **Recrutamento**.
2. Entre como coordenador. Em **Candidatos**, cadastre uma pessoa fictícia para esse estudo, avalie os critérios até obter `ELEGIVEL`, registre o consentimento simulado `ACEITO` e confirme a inclusão. Exercite uma validação de formulário ou a tentativa duplicada. Em **Agendamentos**, selecione a inclusão e a visita planejada, com horário futuro.
3. No Swagger, obtenha o UUID da conta participante com `GET /api/users` usando login de administrador. Use o token do **coordenador vinculado** para `GET /api/studies/{studyId}/included-participants` e copie o `id` da inclusão, distinto do ID do candidato. Execute `PUT /api/studies/{studyId}/included-participants/{participantId}/user` com `{"userId":"UUID-da-conta-participante"}`. Use conta ativa com perfil participante e inclusão do estudo ainda ativa. Repetir o mesmo vínculo retorna sucesso. O passo é feito pela API, pois a interface web não oferece essa operação. Nunca inclua tokens nas capturas.
4. Entre como participante no app. Confira **Meus Estudos** e **Minhas Visitas**. Sem o vínculo, as listas ficam vazias. Confirme uma visita futura. Para demonstrar reagendamento, use outro agendamento futuro e solicite nova data. Como coordenador, decida na agenda web e volte à aba de visitas no app para conferir a atualização.
5. Como coordenador, registre uma visita como realizada. Como pesquisador, registre um resultado fictício da atividade. Consulte o histórico em **Participantes**, incluindo filtros. Para retirada voluntária, solicite no app e decida como coordenador pela tela de participantes. É possível demonstrar rejeição seguida de novo pedido e efetivação. Use outra inclusão para demonstrar retirada direta se quiser comparar os dois percursos.
6. Abra **Painel** e **Relatórios** na web, selecione o estudo e confira os totais. Imprima o relatório pelo navegador. A retirada preserva resultados e histórico, cancela visitas pendentes e mantém a inclusão no total que ocupa vagas.

## 6. Testes e cobertura

| Comando | Finalidade |
|---|---|
| `mvn -B -f backend/pom.xml verify` | Suíte padrão e gate agregado JaCoCo. |
| `mvn -B -f backend/pom.xml -Ppostgres-it verify` | Integração com banco exclusivo e gate por serviço. Configure os opt-ins e conexão do [guia backend](backend/README.md#testes-e-cobertura). |
| Em `web/`, `npm test`, `npm run lint`, `npm run build` | Vitest, Node, lint e compilação. |
| Em `web/`, `npx playwright install chromium` e `npm run test:e2e` | Chromium, API e PostgreSQL de QA reais. Siga [os pré-requisitos do E2E](web/README.md#8-comandos-e-testes). |
| Em `mobile/`, `npm run test:ci -- --runInBand`, `npm run lint` e `npx --no-install tsc --noEmit` | Jest com cobertura, lint Expo e tipos. |

Na R21 de 10/12/2026 foram registrados **543 testes backend** (536 Surefire e 7 Failsafe), **531 web** (464 Vitest e 67 Node), **98 Jest mobile**, **14 E2E web** e **4 cenários distintos no Android físico**, com 24 verificações. O caso Android foi ignorado na execução web e aprovado separadamente. JaCoCo registrou **96,33%** no agregado (1.312/1.362 linhas) e **95,09%** nos serviços (814/856). Todos os **22 serviços** superaram o gate de **80%**. Os cinco jobs comprovados no snapshot R21 pertencem ao merge do PR #93 (`5e6dcf3`). [Relatório R21](docs/qa/r2-final/README.md) · [CSV JaCoCo](docs/qa/r2-final/jacoco.csv) · [Histórico de QA](docs/qa/README.md)

A R21 registra alertas npm audit sem críticos, Android físico via Expo Go e riscos descritos na [Release 2](releases/release2/README.md#problemas-conhecidos-e-pendências).

## 7. Swagger e contratos

Abra [Swagger UI](http://localhost:8080/swagger-ui.html) com a API dev ativa. O [OpenAPI JSON](http://localhost:8080/v3/api-docs) descreve os contratos. Execute `POST /api/auth/login` com conta fictícia e use o token com **Authorize** para testar endpoints do perfil. Consulte o [guia backend](backend/README.md#referência-da-api) para permissões e erros esperados.

## 8. Releases e handoff

- [Release 1 — Sprints 1 e 2](releases/release1/README.md)
- [Release 2 — Sprints 3 e 4](releases/release2/README.md)
- [Release 3 — estrutura para a equipe receptora](releases/release3/README.md)
- Guias do [backend](backend/README.md), [web](web/README.md) e [mobile](mobile/README.md)
- [Padrão de commits](docs/padronizacao_commit.md) · [Modelo de PR](.github/PULL_REQUEST_TEMPLATE.md) · [Backlog Azure TEAM6](https://dev.azure.com/engsw2/TEAM6/_sprints)

Consulte o parecer técnico, as condições de aceite e as etapas de versionamento e publicação no [registro de encerramento da Release 2](releases/release2/README.md#parecer-técnico-final).
