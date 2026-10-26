# ClinicalStudyPB — Sistema de Gestão de Estudos Clínicos

Projeto acadêmico de **Engenharia de Software II — 2026.2**, da Universidade Estadual da Paraíba (UEPB).

> **Situação da documentação — 19/10/2026:** estrutura inicial do monorepo e organização de pacotes iniciadas, conforme informado pela equipe. Este README reúne o escopo, a arquitetura proposta e o planejamento da entrega. A conclusão dos requisitos, versões, comandos de execução e evidências ainda depende de validação no código do projeto. Diagramas representam o projeto previsto e devem acompanhar sua implementação.

## Sumário

1. [Apresentação e escopo do sistema](#1-apresentação-e-escopo-do-sistema)
2. [Arquitetura utilizada](#2-arquitetura-utilizada)
3. [Funcionalidades desenvolvidas](#3-funcionalidades-desenvolvidas)
4. [Stack tecnológico](#4-stack-tecnológico)
5. [Instalação e execução](#5-instalação-e-execução)
6. [Testes e cobertura](#6-testes-e-cobertura)
7. [Documentação da API](#7-documentação-da-api)
8. [Releases e histórico de entregas](#8-releases-e-histórico-de-entregas)

## 1. Apresentação e escopo do sistema

O ClinicalStudyPB é um sistema simplificado para gerenciar o ciclo de vida operacional de estudos clínicos: cadastro de protocolos, recrutamento de candidatos, avaliação de elegibilidade, consentimento simulado, inclusão de participantes, agendamento de visitas, acompanhamento e encerramento dos estudos.

O projeto utiliza **dados fictícios**. Não realiza diagnósticos nem decisões clínicas automatizadas. Seu objetivo é apoiar a organização, a execução e o acompanhamento dos estudos.

### Perfis de usuários

| Perfil | Responsabilidades no sistema | Interface |
|---|---|---|
| Administrador | Gerenciar usuários, perfis de acesso, configurações e registros de auditoria, conforme o escopo definido | Web |
| Pesquisador | Cadastrar protocolos, definir critérios, acompanhar participantes e gerar relatórios | Web |
| Coordenador do estudo | Organizar recrutamento, avaliar elegibilidade, agendar visitas e acompanhar pendências | Web |
| Participante | Consulta suas visitas agendadas, acompanha sua participação no estudo, registra informações solicitadas e pode solicitar a retirada do estudo | Mobile |


### Funcionalidades principais

- Gerenciamento de usuários, autenticação e controle de acesso por perfil.
- Cadastro de estudos, critérios de inclusão/exclusão e visitas previstas.
- Recrutamento, elegibilidade, consentimento simulado e inclusão respeitando as vagas.
- Agendamento e registro de visitas, avaliações fictícias e retirada de participantes.
- Aplicativo do participante para consulta e solicitações.
- Painel de monitoramento e relatórios por estudo.

### Equipe

| Integrante | Papel | Responsabilidades iniciais |
|---|---|---|
| Leonardo Ferreira | Líder técnico / Gerente | Arquitetura, padrões, API, integração, decisões técnicas e acompanhamento da sprint |
| Alissom | Desenvolvedor Backend | Modelagem, persistência, regras de negócio, serviços, endpoints e testes |
| Raiff | Desenvolvedor Web | Usuários, login, estado de autenticação, rotas protegidas e integração com API |
| João Gabriel | Desenvolvedor Web | Layout geral, cadastro/listagem de estudos e integração com API |
| Joaquim | Desenvolvedor Mobile | React Native + Expo, navegação, protótipos, testes iniciais e documentação |
| Antonio | QA / DevOps | Infraestrutura de testes, cobertura, CI, evidências e apoio à implementação |

A divisão web acima registra a organização da Sprint 1 e pode evoluir para os módulos seguintes. Testes, documentação, planejamento e revisão de código são responsabilidades compartilhadas. Complementar a identificação com os nomes completos e usuários GitHub ainda não informados.

## 2. Arquitetura utilizada

### Organização e comunicação

O projeto adota um **monorepo** com backend, web, mobile e documentação. O backend é uma única aplicação Spring Boot, organizada por funcionalidade e com separação de responsabilidades entre camadas.

```mermaid
flowchart TB
    WEB["Web — React + TypeScript"] -->|"HTTP REST / JSON"| API["Backend — Java + Spring Boot"]
    MOBILE["Mobile — React Native + Expo"] -->|"HTTP REST / JSON"| API
    API -->|"JPA / JDBC"| DB[("PostgreSQL")]
```

A API é compartilhada pelas duas interfaces. Somente o backend acessa o banco, aplica as regras de negócio e autoriza operações. Web e mobile apresentam dados e enviam solicitações;

### Decisões iniciais

| Decisão | Motivo |
|---|---|
| Monorepo | Reunir código, documentação e revisões para facilitar a integração dos seis integrantes |
| Backend único | Reduzir configuração e complexidade operacional no escopo acadêmico |
| Pacotes por funcionalidade | Manter próximos os arquivos de cada requisito e facilitar manutenção |
| Separação entre Controller, Service e Repository | Evitar misturar HTTP, regras de negócio e persistência |
| DTOs de entrada e saída | Definir contratos da API e evitar exposição de dados internos, como hashes de senha |
| API REST documentada em OpenAPI | Permitir integração previsível com web e mobile e apoiar a troca de equipes |
| Migrações versionadas | Reproduzir o esquema do banco entre ambientes; ferramenta ainda a confirmar |
| PRs e testes automatizados | Revisar mudanças e verificar regressões antes da integração |

### Estrutura de pastas proposta (não definitivo)

```text
ClinicalStudyPB/
├── .github/
│   ├── pull_request_template.md
│   └── workflows/
├── backend/
│   ├── pom.xml
│   ├── mvnw
│   ├── mvnw.cmd
│   └── src/
│       ├── main/
│       │   ├── java/br/edu/uepb/clinicalstudypb/
│       │   │   ├── ClinicalStudyPbApplication.java
│       │   │   ├── auth/
│       │   │   ├── config/
│       │   │   ├── exception/
│       │   │   ├── security/
│       │   │   ├── study/
│       │   │   └── user/
│       │   └── resources/
│       │       ├── application.yml
│       │       └── db/migration/
│       └── test/
├── web/
├── mobile/
├── docs/
│   ├── organizacao-e-padroes.md
│   └── evidencias/
├── releases/
│   ├── release1/README.md
│   ├── release2/README.md
│   └── release3/README.md
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```


### Pacotes e camadas do backend

| Pacote | Conteúdo e responsabilidade |
|---|---|
| `user` | Usuários, perfis, `UserController`, `UserService`, `UserRepository` e DTOs |
| `study` | Estudos, `StudyController`, `StudyService`, `StudyRepository` e DTOs |
| `auth` | Operações de autenticação, como `AuthController`, `AuthService` e DTOs de login |
| `security` | Configuração de autenticação, autorização e proteção das requisições |
| `config` | Configurações gerais, CORS e OpenAPI quando necessárias |
| `exception` | Tratamento padronizado de erros e exceções da aplicação |

| Elemento | Responsabilidade |
|---|---|
| Controller | Receber HTTP, validar a entrada, chamar o Service e devolver a resposta |
| Service | Executar regras de negócio e coordenar operações/transações |
| Repository | Consultar e persistir entidades |
| Entidade | Representar os dados e relações persistidos |
| DTO | Definir os campos aceitos na entrada ou retornados na saída |

O pacote raiz é `br.edu.uepb.clinicalstudypb`; `src/main/java` não faz parte da declaração `package`. Manter a classe principal no pacote raiz. Adicionar pacotes dos módulos futuros quando os respectivos requisitos forem implementados.

### Casos de uso (EM BREVE)




### Modelo de domínio conceitual (EM BREVE)


### Diagrama de sequência — Autenticação

Fluxo de autenticação do ClinicalStudyPB utilizando Spring Security e JWT.

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuário
    participant W as Aplicação Web
    participant API as API / Spring Security
    participant S as AuthService
    participant DB as PostgreSQL

    U->>W: Informar e-mail e senha
    W->>API: POST /api/auth/login
    API->>S: Autenticar usuário
    S->>DB: Buscar usuário pelo e-mail
    DB-->>S: Retornar usuário ou ausência
    S->>S: Verificar credenciais com PasswordEncoder

    alt Credenciais inválidas
        S-->>API: Informar falha de autenticação
        API-->>W: 401 Unauthorized
        W-->>U: Exibir mensagem de credenciais inválidas
    else Credenciais válidas
        S->>S: Gerar JWT assinado com expiração
        S-->>API: Retornar token e dados públicos do usuário
        API-->>W: 200 OK com resultado do login
        W->>W: Atualizar estado de autenticação
        W-->>U: Exibir área autenticada
    end
```

### Sequência — inclusão de participante (EM BREVE)


Detalhamento adicional: [Arquitetura](docs/arquitetura.md) e [Organização e padrões](docs/organizacao-e-padroes.md).

## 3. Funcionalidades desenvolvidas

a seguir temos a **tabela de mapeamento de funcionalidades desenvolvidas**. Uma tabela que registra o escopo e o estado atual de cada RF. Deve ser realizada a atualização de cada linha para “Concluído”, “Parcial” ou “Sem implementação confirmada” com base no andamento do projeto.

| RF | Comportamento esperado | Interface | Situação documental |
|---|---|---|---|
| RF01 | Cadastrar e gerenciar usuários nos quatro perfis | Web | Planejado na Sprint 1; conclusão não confirmada |
| RF02 | Autenticar e encerrar sessão | Web/Mobile | Web planejada na Sprint 1; cronograma mobile a confirmar |
| RF03 | Restringir funcionalidades conforme perfil | Web/Mobile | Base/API e web planejadas na Sprint 1; mobile a confirmar |
| RF04 | Cadastrar estudos com título, objetivo, responsável, datas e limite | Web | Planejado na Sprint 1; conclusão não confirmada |
| RF05 | Definir critérios de inclusão e exclusão | Web | Sem implementação confirmada |
| RF06 | Definir visitas previstas e atividades | Web | Sem implementação confirmada |
| RF07 | Gerenciar estados: planejamento, recrutamento, execução e encerrado | Web | Sem implementação confirmada |
| RF08 | Cadastrar candidatos vinculados a um estudo | Web | Sem implementação confirmada |
| RF09 | Registrar avaliação de elegibilidade | Web | Sem implementação confirmada |
| RF10 | Registrar consentimento simulado | Web | Sem implementação confirmada |
| RF11 | Incluir elegíveis com consentimento, respeitando vagas | Web | Sem implementação confirmada |
| RF12 | Agendar visitas para participantes incluídos | Web | Sem implementação confirmada |
| RF13 | Registrar realização, ausência ou cancelamento de visita | Web | Sem implementação confirmada |
| RF14 | Registrar resultados fictícios de avaliações | Web | Sem implementação confirmada |
| RF15 | Consultar histórico de visitas e avaliações | Web | Sem implementação confirmada |
| RF16 | Registrar retirada de participante | Web | Sem implementação confirmada |
| RF17 | Consultar estudos em que o participante está incluído | Mobile | Sem implementação confirmada |
| RF18 | Exibir próximas visitas e histórico de comparecimento | Mobile | Sem implementação confirmada |
| RF19 | Confirmar presença prevista ou solicitar reagendamento | Mobile | Sem implementação confirmada |
| RF20 | Solicitar retirada voluntária | Mobile | Sem implementação confirmada |
| RF21 | Exibir quantidades de candidatos, incluídos e visitas | Web | Sem implementação confirmada |
| RF22 | Gerar relatório de recrutamento e acompanhamento por estudo | Web | Sem implementação confirmada |

**O requisito surpresa será definido pela professora durante a Release 3.**

### Capturas e exemplos de uso

**Evidências pendentes:** inserir capturas reais das interfaces, com dados fictícios, e links relativos quando cada funcionalidade estiver disponível. Não usar protótipos como prova de implementação.

| Exemplo a documentar | Sucesso | Erro ou validação |
|---|---|---|
| RF01 — Usuários | Cadastro e usuário exibido na listagem | Campos inválidos ou email duplicado |
| RF02 — Autenticação | Acesso após login | Credenciais inválidas |
| RF03 — Permissões | Funcionalidade autorizada para o perfil | Operação negada ao perfil sem permissão |
| RF04 — Estudos | Estudo cadastrado e listado | Dados obrigatórios ausentes ou inválidos |
| RF19 — Mobile, quando entregue | Confirmação ou solicitação registrada | Solicitação inválida conforme regra implementada |

Sugestão de caminho: `docs/evidencias/release1/web/` e `docs/evidencias/release1/mobile/`. Exemplo de sintaxe a inserir somente depois de adicionar a imagem:

```markdown
![RF01: cadastro realizado com sucesso](docs/evidencias/release1/web/rf01-sucesso.png)
```

## 4. Stack tecnológico

Stack escolhida: **Java + React**, correspondente à Stack A do enunciado. **As versões exatas ainda precisam ser confirmadas**.

| Área | Tecnologia | Situação / versão |
|---|---|---|
| Backend | Java, Spring Boot | Escolhidos; versões a confirmar |
| Persistência | Spring Data JPA, PostgreSQL | Planejados; versões a confirmar |
| Segurança | Spring Security e JWT | Planejados; biblioteca/estratégia JWT a confirmar |
| Web | React e TypeScript | Escolhidos; versões a confirmar |
| Mobile | React Native e Expo | Escolhidos; versões compatíveis a confirmar |
| Build backend | Maven e Maven Wrapper | Propostos; versão a confirmar no wrapper |
| Ambiente JavaScript | Node.js e gerenciador de pacotes | Versões e gerenciador a confirmar |
| Testes backend | JUnit e Mockito | Propostos pela Stack A; configuração a confirmar |
| Testes web | Vitest e testes de componentes | Propostos; bibliotecas/versões a confirmar |
| Testes mobile | Jest e testes de componentes | Propostos; bibliotecas/versões a confirmar |
| E2E web | Playwright | Proposto; configuração a confirmar |
| E2E mobile | Ferramenta a definir | Pendente; o fluxo automatizado mobile é exigido |
| Cobertura backend | JaCoCo | Planejado na Sprint 1; versão a confirmar |
| API | OpenAPI / Swagger UI | Planejados; dependência/versão a confirmar |
| Execução local | Docker e Docker Compose | Planejados; versões a confirmar |
| CI | GitHub Actions | Planejada na Sprint 1 |
| Gestão / versionamento | Azure DevOps / GitHub | Ferramentas definidas pela equipe |

Java aproveita o conhecimento da equipe em orientação a objetos; React e React Native permitem compartilhar conhecimentos de TypeScript; PostgreSQL atende à persistência relacional. Versionar os arquivos de dependências, lockfiles e wrappers para reproduzir o ambiente. **Atualizar esta tabela com as versões realmente usadas**.

### Pré-requisitos do ambiente

- Git e acesso ao repositório da equipe.
- JDK compatível com o Spring Boot escolhido e `JAVA_HOME` configurado.
- Node.js e gerenciador compatíveis com web/mobile.
- Docker com Docker Compose disponível e em execução, caso o banco seja executado em container.
- Emulador ou dispositivo físico compatível com o projeto Expo.
- Acesso à rede entre o dispositivo/emulador e o backend para os testes de integração mobile.

A publicação em lojas de aplicativos não é necessária: o aplicativo deve executar em emulador ou dispositivo, conforme o enunciado.

## 5. Instalação e execução (APENAS MODELO - PROJETO AINDA NÃO SUFICIENTEMENTE IMPLEMENTADO)

> **Roteiro proposto, ainda não validado no repositório:** os comandos abaixo dependem da geração dos projetos e dos arquivos de configuração. A documentação final da release deverá substituir os campos pendentes e comprovar a execução a partir de um clone limpo.

### 5.1 Obter o código

Copiar a URL real do repositório GitHub da equipe e substituir o marcador:

```bash
git clone <https://github.com/leonardo-istamilo/ClinicalStudyPB.git>
cd ClinicalStudyPB
```

Para reproduzir uma entrega, usar sua tag (`release1`, `release2` ou `release3`) somente após a publicação da tag correspondente.

### 5.2 Configurar ambiente e banco

1. Conferir `.env.example` e criar um arquivo local `.env`, ignorado pelo Git.
2. Preencher os valores do ambiente de desenvolvimento: banco, usuário, senha fictícia/local, portas e URLs.
3. Confirmar os nomes das variáveis usados no `docker-compose.yml` e na aplicação. Eles ainda não foram fornecidos.
4. Com o Compose configurado para o banco, iniciar os serviços a partir da raiz:

```bash
docker compose up -d
docker compose ps
```

O Spring Boot não carrega `.env` automaticamente só por sua presença no diretório. Exportar as variáveis exigidas no processo do backend, configurá-las na IDE ou fornecê-las pelo mecanismo definido pela equipe. Registrar aqui esse mecanismo quando implementado.

**Migrações e dados de demonstração:** definir e documentar como aplicar o esquema e carregar dados fictícios. Informar o comando ou a execução automática realmente configurada; essa etapa está pendente.

### 5.3 Iniciar o backend

Depois de configurar o banco e as variáveis do backend, usar o wrapper, caso o projeto adote Maven:

```bash
cd backend
./mvnw spring-boot:run
```

No PowerShell do Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**URL/porta da API:** a confirmar na configuração da aplicação. Registrar a URL real e o endpoint usado para verificar a inicialização.

### 5.4 Iniciar a aplicação web

Se a equipe adotar npm, houver `package-lock.json` e o script `dev` estiver definido, executar em outro terminal, partindo da raiz:

```bash
cd web
npm ci
npm run dev
```

Configurar a URL da API pela variável realmente usada no cliente HTTP. **Nome da variável e URL/porta web:** pendentes. Autorizar essa origem na configuração CORS do backend.

### 5.5 Iniciar o aplicativo mobile

Se a equipe adotar npm e disponibilizar o lockfile, executar em outro terminal, partindo da raiz:

```bash
cd mobile
npm ci
npx expo start
```

Seguir as opções exibidas pelo Expo para o emulador ou dispositivo compatível. O uso de Expo Go ou de development build depende das dependências escolhidas e deve ser documentado por Joaquim.

Configurar a URL da API com um endereço alcançável pelo dispositivo. Em celular físico, `localhost` aponta para o próprio celular; utilizar o endereço da máquina que executa a API, acessível na rede, e liberar a porta necessária. **Nome da variável mobile e endereço de teste:** pendentes.

### 5.6 Credenciais fictícias de demonstração

As contas abaixo ainda precisam ser criadas pelo mecanismo de seed escolhido. Não existem credenciais funcionais confirmadas nesta documentação.

| Perfil | Login fictício carregado no seed | Senha de demonstração |
|---|---|---|
| Administrador | Pendente | Pendente |
| Pesquisador | Pendente | Pendente |
| Coordenador | Pendente | Pendente |
| Participante | Pendente | Pendente |

Preencher com contas exclusivamente fictícias quando o seed estiver disponível. Informar também os estudos e participantes de exemplo necessários à demonstração.

### 5.7 Verificar a execução

- Fazer login com os quatro perfis e conferir suas permissões.
- Exercitar RF01–RF04 conforme os requisitos realmente entregues.
- Verificar persistência após reiniciar o backend.
- Executar o mobile em dispositivo/emulador e verificar a comunicação com a API quando implementada.
- Registrar a execução a partir de clone limpo no README da release, incluindo problemas conhecidos.

## 6. Testes e cobertura

### Estratégia e situação

| Nível | O que verificar | Situação comprovada |
|---|---|---|
| Unitários backend | Regras de elegibilidade, vagas, estados e demais regras relevantes | Sem resultados fornecidos |
| Integração backend | Principais endpoints, serviços, repositórios e banco | Sem resultados fornecidos |
| Componentes web | Formulários, ações, mensagens e validações | Sem resultados fornecidos |
| Componentes mobile | Login, estudos, visitas e confirmações | Sem resultados fornecidos |
| E2E web | Pelo menos um fluxo completo automatizado | Sem resultados fornecidos |
| E2E mobile | Pelo menos um fluxo completo automatizado no aplicativo | Sem resultados fornecidos |
| CI | Execução de testes a cada PR ou integração à `main` | Configuração prevista; execução não comprovada |

### Comandos de teste

Backend Maven, depois de o projeto estar configurado:

```bash
cd backend
./mvnw verify
```

Windows: `./mvnw.cmd verify`. A execução de testes de integração e a geração de cobertura dependem dos plugins e fases configurados no `pom.xml`.

Para web e mobile, registrar os scripts reais de teste presentes nos respectivos `package.json`. **Comandos de componentes, cobertura e E2E ainda pendentes de confirmação.**

### Cobertura mínima

O enunciado exige comprovar **pelo menos 80% das linhas do código de negócio do backend**, excluindo código gerado e configurações. Essa é uma meta de avaliação; não representa uma cobertura já atingida.

Com JaCoCo configurado, registrar os pacotes considerados código de negócio, as exclusões justificadas e os contadores de linhas cobertas e totais. Configurar o gate de cobertura para o mesmo escopo do relatório.

| Indicador da versão entregue | Resultado |
|---|---|
| Tag / commit avaliado | Não informado |
| Data e ambiente da execução | Não informados |
| Testes executados / aprovados / falhos / ignorados | Não medidos |
| Linhas de negócio cobertas / total | Não medidas |
| Percentual de cobertura | Não medido |
| Atendimento à meta de 80% | Não comprovado |
| Relatório de testes e relatório JaCoCo | Pendentes |
| Execução da CI correspondente | Pendente |

O relatório da release deverá incluir comandos, resultados, falhas, escopo da cobertura e links para evidências. Caminhos comuns como `backend/target/site/jacoco/index.html` e `backend/target/surefire-reports/` só devem ser usados depois de confirmar a configuração. Relatórios gerados podem ser publicados como artefatos da CI; vincular a execução correspondente à tag entregue.

## 7. Documentação da API (APENAS MODELO - PROJETO AINDA NÃO SUFICIENTEMENTE IMPLEMENTADO)

A API HTTP REST compartilhada por web e mobile deve ser documentada em **OpenAPI** e disponibilizada em **Swagger UI**, conforme o enunciado.

| Informação | Valor |
|---|---|
| URL base da API | A confirmar |
| URL do Swagger UI | A confirmar após configurar e executar o backend |
| URL/arquivo da especificação OpenAPI | A confirmar |
| Estratégia de autenticação | JWT previsto; contrato final pendente |

A documentação deverá descrever endpoints, DTOs, campos obrigatórios, respostas de sucesso, erros, paginação quando houver e permissões. Registrar como obter o token e usá-lo na interface Swagger quando a segurança estiver configurada.

Não há endereço funcional de Swagger confirmado nesta versão do README. Atualizar esta seção com o link testado antes da entrega.

## 8. Releases e histórico de entregas (MODELO PARA PREENCHIMENTO)

Os links abaixo são os destinos exigidos para os documentos de cada release. Os respectivos arquivos devem ser criados e preenchidos no repositório; os links não indicam que as entregas já foram publicadas.

| Entrega | Documento | Tag exigida | Situação nesta documentação |
|---|---|---|---|
| Release 1 | [README da Release 1](releases/release1/README.md) | `release1` | Publicação não confirmada |
| Release 2 | [README da Release 2](releases/release2/README.md) | `release2` | Publicação não confirmada |
| Release 3 | [README da Release 3](releases/release3/README.md) | `release3` | Publicação não confirmada |

### Conteúdo de cada release

Cada README de release deve registrar:

- Objetivo da entrega e sprints abrangidas.
- Requisitos previstos, concluídos, parciais e não implementados, com justificativas.
- Funcionalidades entregues, capturas e exemplos de sucesso/validação.
- Alterações na arquitetura e na stack.
- Resultados dos testes e cobertura daquela versão.
- Problemas conhecidos e pendências.
- **Processo de desenvolvimento, por sprint:** objetivo, PBIs/tasks, papéis e contribuições, burndown do Azure com análise e revisão com impedimentos e melhorias.

Ao finalizar a entrega, criar a tag correspondente e uma GitHub Release associada, com resumo e link para o README da release. A avaliação utiliza a versão identificada pela tag. Preservar o funcionamento dos requisitos das entregas anteriores.

Na Release 3, após a troca de projetos, a equipe receptora também deve registrar versão recebida, resultado da instalação, análise da arquitetura/código/testes, plano de manutenção e requisito surpresa, alterações/refatorações, testes de regressão e atualização das instruções de execução.

### Referência acadêmica

Estrutura elaborada conforme o documento **“PROJETO – Eng.Sw.2 2026.2 — ClinicalStudyPB”**, especialmente a seção 10, “Sobre as entregas”. Os papéis nominais e a organização inicial foram complementados pelo planejamento adotado pela equipe. Este README deve evoluir junto com o código e as evidências de cada entrega.
