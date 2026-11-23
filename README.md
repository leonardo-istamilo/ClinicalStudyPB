# ClinicalStudyPB — Sistema de Gestão de Estudos Clínicos

Projeto acadêmico de **Engenharia de Software II — 2026.2**, da Universidade Estadual da Paraíba (UEPB).

> **Estado do repositório — 10/11/2026:** backend e web implementam o fluxo de estudos e recrutamento até a inclusão de candidatos (RF01–RF11, incluindo a integração web/API de RF06 em sessões autenticadas). O modo demonstrativo de visitas e o app mobile usam dados simulados; o mobile ainda não consome a API. Os diagramas de requisitos que excedem esse escopo representam o sistema proposto, não funcionalidades já entregues. Use somente dados fictícios.

## Sumário

- [ClinicalStudyPB — Sistema de Gestão de Estudos Clínicos](#clinicalstudypb--sistema-de-gestão-de-estudos-clínicos)
  - [1. Apresentação e escopo do sistema](#1-apresentação-e-escopo-do-sistema)
    - [Perfis de usuários](#perfis-de-usuários)
    - [Funcionalidades principais](#funcionalidades-principais)
    - [Matriz de permissões planejada](#matriz-de-permissões-planejada)
    - [Equipe](#equipe)
  - [2. Arquitetura utilizada](#2-arquitetura-utilizada)
    - [Organização e comunicação](#organização-e-comunicação)
    - [Decisões arquiteturais](#decisões-arquiteturais)
    - [Estrutura inicial de diretórios (proposta)](#estrutura-inicial-de-diretórios-proposta)
    - [Estrutura atual dos módulos](#estrutura-atual-dos-módulos)
    - [Pacotes e camadas do backend](#pacotes-e-camadas-do-backend)
    - [Casos de uso](#casos-de-uso)
    - [Fluxo de navegação](#fluxo-de-navegação)
      - [Navegação Web](#navegação-web)
      - [Navegação Mobile do participante](#navegação-mobile-do-participante)
    - [Modelo de domínio implementado](#modelo-de-domínio-implementado)
    - [Diagrama de sequência — Autenticação](#diagrama-de-sequência--autenticação)
    - [Diagrama de Sequência — inclusão de participante](#diagrama-de-sequência--inclusão-de-participante)
    - [Fluxo web implementado: estudo até inclusão (RF04, RF07–RF11)](#fluxo-web-implementado-estudo-até-inclusão-rf04-rf07rf11)
    - [Diagrama de Sequência — Agendar visita - RF12](#diagrama-de-sequência--agendar-visita---rf12)
    - [Diagrama de Sequência - Registrar visita e resultados — RF13 e RF14](#diagrama-de-sequência---registrar-visita-e-resultados--rf13-e-rf14)
    - [Diagrama de Sequência - Solicitar e registrar retirada — RF20 e RF16](#diagrama-de-sequência---solicitar-e-registrar-retirada--rf20-e-rf16)
    - [Diagrama de Sequência - Cadastrar e configurar estudo — RF04 a RF06](#diagrama-de-sequência---cadastrar-e-configurar-estudo--rf04-a-rf06)
    - [Diagrama de Sequência - Confirmar presença ou solicitar reagendamento — RF19](#diagrama-de-sequência---confirmar-presença-ou-solicitar-reagendamento--rf19)
    - [Diagrama de Sequência - Gerar relatório por estudo — RF22](#diagrama-de-sequência---gerar-relatório-por-estudo--rf22)
  - [3. Funcionalidades desenvolvidas](#3-funcionalidades-desenvolvidas)
    - [Capturas e exemplos de uso](#capturas-e-exemplos-de-uso)
  - [4. Stack tecnológico](#4-stack-tecnológico)
    - [Pré-requisitos do ambiente](#pré-requisitos-do-ambiente)
  - [5. Instalação e execução](#5-instalação-e-execução)
    - [5.1 Verificar os pré-requisitos](#51-verificar-os-pré-requisitos)
    - [5.2 Configurar ambiente e banco](#52-configurar-ambiente-e-banco)
    - [5.3 Iniciar o backend](#53-iniciar-o-backend)
    - [5.4 Iniciar a aplicação web](#54-iniciar-a-aplicação-web)
    - [5.5 Iniciar o aplicativo mobile](#55-iniciar-o-aplicativo-mobile)
    - [5.6 Credenciais fictícias de demonstração](#56-credenciais-fictícias-de-demonstração)
    - [5.7 Verificar a execução](#57-verificar-a-execução)
  - [6. Testes e cobertura](#6-testes-e-cobertura)
    - [Estratégia e situação](#estratégia-e-situação)
    - [Comandos de teste](#comandos-de-teste)
    - [Cobertura mínima](#cobertura-mínima)
  - [7. Documentação da API](#7-documentação-da-api)
  - [8. Releases e histórico de entregas](#8-releases-e-histórico-de-entregas)
    - [Conteúdo de cada release](#conteúdo-de-cada-release)
    - [Referência acadêmica](#referência-acadêmica)
  - [9. Documentação do projeto](#9-documentação-do-projeto)

## 1. Apresentação e escopo do sistema

O ClinicalStudyPB é um sistema acadêmico para apoiar o gerenciamento de estudos clínicos com dados fictícios. No escopo implementado, a aplicação web permite gerenciar usuários e estudos, configurar critérios e visitas previstas, conduzir o recrutamento, avaliar elegibilidade, registrar consentimento simulado e incluir candidatos. Em sessões autenticadas, visitas e atividades são persistidas pela API; a demonstração usa dados locais. O mobile é um protótipo navegável que usa dados e autenticação simulados.

O projeto utiliza **dados fictícios**. Não realiza diagnósticos nem decisões clínicas automatizadas. Seu objetivo é apoiar a organização, a execução e o acompanhamento dos estudos.

### Perfis de usuários

| Perfil | Responsabilidades no sistema | Interface |
|---|---|---|
| Administrador | Gerenciar usuários, perfis de acesso, configurações e registros de auditoria, conforme o escopo definido | Web |
| Pesquisador | Cadastrar protocolos, definir critérios, acompanhar participantes e gerar relatórios | Web |
| Coordenador do estudo | Organizar recrutamento, avaliar elegibilidade, agendar visitas e acompanhar pendências | Web |
| Participante | Consulta suas visitas agendadas, acompanha sua participação no estudo, registra informações solicitadas e pode solicitar a retirada do estudo | Mobile |


### Funcionalidades principais

- Gerenciamento de usuários, login JWT e controle de acesso por perfil no backend e na web.
- Cadastro e edição de estudos, critérios de inclusão/exclusão e transições de estado.
- Cadastro de candidatos, avaliação de elegibilidade, consentimento simulado e inclusão com validação de vagas.
- Gerenciamento web de visitas previstas e atividades integrado à API em sessões autenticadas; modo demonstrativo com dados em memória.
- Protótipo mobile com login e telas de estudos e visitas usando mocks, sem integração à API.
- Agendamento individual, acompanhamento de visitas e relatórios (RF12–RF22): previstos, mas ainda sem implementação confirmada.

### Matriz de permissões planejada

A matriz abaixo registra o desenho de permissões dos requisitos. A implementação atual cobre somente parte do escopo (consulte [Funcionalidades desenvolvidas](#3-funcionalidades-desenvolvidas)); a presença de uma permissão nesta tabela não significa que a funcionalidade já esteja implementada.

**Legenda:** `C` = cadastrar/registrar; `L` = listar/consultar; `A` = alterar/atualizar; `E` = excluir; `—` = sem acesso.

| Requisito / funcionalidade | Administrador | Pesquisador | Coordenador | Participante |
|---|---|---|---|---|
| **RF01 — Gerenciar usuários e perfis** | C/L/A/E | — | — | — |
| **RF02 — Entrar e encerrar sessão** | Entrar/sair | Entrar/sair | Entrar/sair | Entrar/sair |
| **RF03 — Controle de acesso** | Gerencia perfis | Conforme perfil | Conforme perfil | Conforme perfil |
| **RF04 — Cadastrar e consultar estudos** | C/L/A | C/L/A | L | — |
| **RF05 — Definir critérios de inclusão e exclusão** | — | C/L/A | L | — |
| **RF06 — Definir visitas previstas e atividades** | — | C/L/A | L | — |
| **RF07 — Gerenciar estado do estudo** | L | L/A | L/A* | — |
| **RF08 — Cadastrar candidatos** | — | L | C/L/A | — |
| **RF09 — Registrar avaliação de elegibilidade** | — | L | C/L/A | — |
| **RF10 — Registrar consentimento simulado** | — | L | C/L/A | — |
| **RF11 — Incluir candidato no estudo** | — | L | C | — |
| **RF12 — Agendar visitas** | — | L | C/L/A | — |
| **RF13 — Registrar realização, ausência ou cancelamento de visitas** | — | L | C/L/A | — |
| **RF14 — Registrar resultados fictícios das avaliações** | — | C/L/A | L | — |
| **RF15 — Consultar histórico de visitas e avaliações** | — | L** | L** | L próprio |
| **RF16 — Registrar retirada de participante** | — | L | C/L/A | — |
| **RF17 — Consultar estudos em que está incluído** | — | — | — | L próprio |
| **RF18 — Consultar próximas visitas e histórico de comparecimento** | — | — | — | L próprio |
| **RF19 — Confirmar presença ou solicitar reagendamento** | — | — | — | C próprio |
| **RF20 — Solicitar retirada voluntária** | — | — | — | C próprio |
| **RF21 — Consultar painel de indicadores** | — | L | L | — |
| **RF22 — Gerar relatório por estudo** | — | L | L | — |
| **Configurações do sistema e auditoria** | C/L/A, conforme a configuração | — | — | — |

\* O coordenador pode acompanhar e atualizar o estado operacional do estudo conforme as regras definidas pela equipe. Se a proposta reservar essa responsabilidade ao pesquisador, remova a permissão de alteração do coordenador.

\** O pesquisador e o coordenador só podem consultar dados dos estudos aos quais estão vinculados. O participante só pode acessar os próprios dados. O pesquisador registra resultados; o coordenador acompanha o histórico.

**Regras importantes para implementar:**

- **RF11:** permitir a inclusão somente após elegibilidade aprovada, consentimento registrado e confirmação de vaga disponível.
- **RF16 e RF20:** o participante solicita a retirada; o coordenador registra a retirada no sistema.
- **RF19:** a confirmação ou solicitação de reagendamento pertence ao próprio participante. O pedido de reagendamento não deve alterar a data automaticamente.
- **Exclusão:** a matriz concede exclusão explícita apenas no gerenciamento de usuários. Para estudos, candidatos, visitas e resultados, preferir cancelamento, inativação ou correção auditada, conforme regras a definir.
- **Administrador:** a proposta especifica gestão de usuários, perfis, configurações e auditoria, mas não concede automaticamente acesso aos dados clínicos. Manter esse acesso separado, a menos que a equipe documente outra regra.

### Equipe

| Integrante | Papel na Sprint 1 | Papel na Sprint 2 |
|---|---|---|
| Leonardo Ferreira | Gerente / Líder técnico | Desenvolvedor Backend |
| Alissom Rodrigues | Desenvolvedor Backend | Gerente / Líder técnico |
| Raiff Telecio | Desenvolvedor Web | Desenvolvedor Web |
| João Gabriel Caetano de Aquino Silva | Desenvolvedor Web | Desenvolvedor Web |
| Joaquim Laureano | Desenvolvedor Mobile | Desenvolvedor Mobile |
| Antonio Lins | QA | QA |

Planejamento, documentação, testes e revisão de código são responsabilidades compartilhadas pela equipe.

## 2. Arquitetura utilizada

### Organização e comunicação

O projeto adota um **monorepo** com backend, web, mobile e documentação. O backend é uma única aplicação Spring Boot, organizada por funcionalidade e com separação de responsabilidades entre camadas.

```mermaid
flowchart TB
    WEB["Web — React + TypeScript<br/>RF01–RF11 (RF06 integrado; demo local)"] -->|"HTTP REST / JSON / JWT"| API["Backend — Java 21 / Spring Boot"]
    MOBILE["Mobile — React Native + Expo<br/>protótipo com mocks"] -.-> MOCK["Serviços e dados simulados"]
    MOBILE -. "integração com API ainda não implementada" .-> API
    API -->|"JPA / Hibernate"| DB[("PostgreSQL 16")]
    API -->|"migrações no startup"| FLYWAY["Flyway"]
```

O backend expõe uma API REST para os clientes. A aplicação web usa a API nos fluxos descritos como integrados; o mobile ainda opera com dados simulados. Somente o backend acessa o banco, aplica regras de negócio e autoriza as chamadas recebidas.

### Decisões arquiteturais

| Decisão | Motivo |
|---|---|
| Monorepo | Reunir código, documentação e revisões para facilitar a integração dos seis integrantes |
| Backend único | Reduzir configuração e complexidade operacional no escopo acadêmico |
| Pacotes por funcionalidade | Manter próximos os arquivos de cada requisito e facilitar manutenção |
| Separação entre Controller, Service e Repository | Evitar misturar HTTP, regras de negócio e persistência |
| DTOs de entrada e saída | Definir contratos da API e evitar exposição de dados internos, como hashes de senha |
| API REST documentada em OpenAPI | Permitir integração previsível com web e mobile e apoiar a troca de equipes |
| Migrações versionadas com **Flyway** | Reproduzir o esquema do banco entre ambientes; scripts em `backend/src/main/resources/db/migration`, aplicados automaticamente na inicialização, com o Hibernate apenas validando o esquema (`ddl-auto: validate`) |
| Autenticação JWT *stateless* | Evitar sessão no servidor e servir web e mobile com o mesmo mecanismo; o encerramento de sessão é feito descartando o token no cliente |
| Identificadores UUID | Evitar ids sequenciais previsíveis expostos na API |
| Exclusão lógica de usuários | Preservar o histórico dos estudos; o usuário é desativado, não apagado |
| PRs e testes automatizados | Revisar mudanças e verificar regressões antes da integração |

### Estrutura inicial de diretórios (proposta)

O diagrama a seguir registra a estrutura proposta no início do projeto; itens marcados como “a criar” não refletem mais o estado atual.

```text
ClinicalStudyPB/
├── .github/
│   ├── pull_request_template.md
│   └── workflows/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/br/edu/uepb/clinicalstudypb/
│       │   │   ├── ClinicalStudyPbApplication.java
│       │   │   ├── auth/
│       │   │   │   ├── AuthController.java
│       │   │   │   ├── AuthService.java
│       │   │   │   ├── LoginRequest.java
│       │   │   │   └── LoginResponse.java
│       │   │   ├── config/
│       │   │   │   ├── DataSeeder.java
│       │   │   │   └── OpenApiConfig.java
│       │   │   ├── exception/
│       │   │   │   ├── ApiError.java
│       │   │   │   ├── BusinessException.java
│       │   │   │   ├── ConflictException.java
│       │   │   │   ├── GlobalExceptionHandler.java
│       │   │   │   └── ResourceNotFoundException.java
│       │   │   ├── security/
│       │   │   │   ├── JwtAuthenticationFilter.java
│       │   │   │   ├── JwtService.java
│       │   │   │   ├── RestSecurityErrorHandler.java
│       │   │   │   └── SecurityConfig.java
│       │   │   ├── study/
│       │   │   │   ├── Study.java
│       │   │   │   ├── StudyController.java
│       │   │   │   ├── StudyRepository.java
│       │   │   │   ├── StudyRequest.java
│       │   │   │   ├── StudyResponse.java
│       │   │   │   ├── StudyService.java
│       │   │   │   └── StudyStatus.java
│       │   │   └── user/
│       │   │       ├── PageResponse.java
│       │   │       ├── Role.java
│       │   │       ├── User.java
│       │   │       ├── UserController.java
│       │   │       ├── UserCreateRequest.java
│       │   │       ├── UserRepository.java
│       │   │       ├── UserResponse.java
│       │   │       ├── UserService.java
│       │   │       └── UserUpdateRequest.java
│       │   └── resources/
│       │       ├── application.yml
│       │       └── db/migration/
│       │           ├── V1__create_users.sql
│       │           └── V2__create_studies.sql
│       └── test/
├── web/
├── mobile/
├── docs/
│   └── organizacao-e-padroes.md
├── releases/
│   └── release1/
│       ├── README.md
│       └── imagens/
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

### Estrutura atual dos módulos

| Módulo | Responsabilidade e organização atual |
|---|---|
| `backend/` | API Spring Boot em camadas e pacotes por domínio: `auth`, `user`, `study`, `criteria`, `candidate`, `visit`, `security`, `exception` e `config`; migrations Flyway e testes JUnit. |
| `web/` | SPA React/TypeScript: autenticação e permissões, usuários, estudos, critérios e recrutamento; integra à API, exceto o estado local de visitas/atividades previstas. |
| `mobile/` | Aplicativo Expo com login, estudos e visitas demonstrativos; os serviços e dados são mocks e não há integração funcional com a API. |
| `docs/` | Padrões e documentação técnica. Os READMEs das releases ficam em `releases/`. |
| `.github/workflows/` | Workflow de CI para web e backend. |


### Pacotes e camadas do backend

| Pacote | Conteúdo e responsabilidade |
|---|---|
| `user` | Usuários, perfis (`Role`), `UserController`, `UserService`, `UserRepository`, DTOs e `PageResponse` (formato de resposta paginada, usado também por `study`) |
| `study` | Estudos, `StudyController`, `StudyService`, `StudyRepository` e DTOs |
| `auth` | Operações de autenticação: `AuthController`, `AuthService` e DTOs de login (`LoginRequest`, `LoginResponse`) |
| `security` | Autenticação, autorização e proteção das requisições: `SecurityConfig` (regras de acesso, BCrypt e CORS), `JwtService`, `JwtAuthenticationFilter` e `RestSecurityErrorHandler` (respostas 401/403 em JSON) |
| `config` | Configuração do OpenAPI (`OpenApiConfig`) e carga dos dados de demonstração (`DataSeeder`) |
| `exception` | Tratamento padronizado de erros e exceções da aplicação |

| Elemento | Responsabilidade |
|---|---|
| Controller | Receber HTTP, validar a entrada, chamar o Service e devolver a resposta |
| Service | Executar regras de negócio e coordenar operações/transações |
| Repository | Consultar e persistir entidades |
| Entidade | Representar os dados e relações persistidos |
| DTO | Definir os campos aceitos na entrada ou retornados na saída |

O pacote raiz é `br.edu.uepb.clinicalstudypb`; `src/main/java` não faz parte da declaração `package`. Os domínios de critérios, recrutamento e visitas previstas foram acrescentados desde a estrutura inicial.

### Casos de uso 

Os diagramas abaixo representam o escopo funcional proposto RF01–RF22, não o status da implementação. No código atual, o escopo web/backend chega a RF11, incluindo RF06 integrado na sessão autenticada; RF12–RF22 e os fluxos funcionais do participante permanecem planejados.

```mermaid
flowchart LR
    ADM["○
    ╱│╲
    ╱ ╲
    Administrador"]

    subgraph SYS["ClinicalStudyPB — Administração"]
        U1(["RF01 · Cadastrar e gerenciar usuários com perfis de pesquisador,
coordenador, administrador e participante."])
        U2(["RF01 · Ativar ou desativar usuários"])
        U3(["RF02 · Impedir e-mails duplicados"])
        U4(["RF02 · Gerenciar perfis e vínculos aos estudos"])
        U5(["RF02 · Permitir autenticação e encerramento de sessão."])

    end

    ADM --- U1
    ADM --- U2
    ADM --- U3
    ADM --- U4
    ADM --- U5

    style ADM fill:transparent,stroke:transparent

```

```mermaid
flowchart LR
    PES["○
    ╱│╲
    ╱ ╲
    Pesquisador"]

    subgraph SYS["ClinicalStudyPB — Pesquisa"]
        U1(["RF04 · Cadastrar estudo"])
        U2(["RF04 · Atualizar estudos"])
        U3(["RF05 · Definir critérios de elegibilidade"])
        U4(["RF06 · Definir visitas previstas"])
        U5(["RF06 · Definir atividades previstas"])
        U6(["RF07 · Gerenciar estados do estudo"])
        U7(["RF14 · Registrar resultados fictícios"])
        U8(["RF15 · Consultar histórico do participante"])
        U9(["RF21 · Consultar painel de indicadores"])
        U10(["RF22 · Gerar relatório por estudo"])
    end

    PES --- U1
    PES --- U2
    PES --- U3
    PES --- U4
    PES --- U5
    PES --- U6
    PES --- U7
    PES --- U8

    style PES fill:transparent,stroke:transparent

```

```mermaid
flowchart LR
    COO["○
    ╱│╲
    ╱ ╲
    Coordenador
    do Estudo"]

    subgraph SYS["ClinicalStudyPB — Operação"]
        U8(["RF08 · Cadastrar candidatos vinculados a um estudo"])
        U9(["RF09 · Registrar avaliação de elegibilidade"])
        U10(["RF10 · Registrar consentimento simulado do candidato"])
        U11(["RF11 · Incluir participante"])
        U12(["RF12 · Agendar visitas"])
        U13(["RF13 · Registrar realização,
        ausência ou cancelamento de visita"])
        U15(["RF15 · Consultar histórico do participante"])
        U16(["RF16 · Registrar retirada"])
        U21(["RF21 · Consultar indicadores"])
        U22(["RF22 · Gerar relatório por estudo"])
    end

    COO --- U8
    COO --- U9
    COO --- U10
    COO --- U11
    COO --- U12
    COO --- U13
    COO --- U15
    COO --- U16
    COO --- U21
    COO --- U22

    style COO fill:transparent,stroke:transparent

```

```mermaid
flowchart LR
    PAR["○
    ╱│╲
    ╱ ╲
    Participante"]

    subgraph SYS["ClinicalStudyPB — Aplicativo"]
        U17(["RF17 · Consultar meus estudos"])
        U18(["RF18 · Consultar próximas visitas
        e histórico de comparecimento"])
        U19A(["RF19 · Confirmar presença prevista"])
        U19B(["RF19 · Solicitar reagendamento"])
        U20(["RF20 · Solicitar retirada voluntária"])
    end

    PAR --- U17
    PAR --- U18
    PAR --- U19A
    PAR --- U19B
    PAR --- U20

    style PAR fill:transparent,stroke:transparent

```

### Fluxo de navegação

Os diagramas abaixo descrevem a navegação prevista para o produto completo. No estado atual, a web implementa fluxos até RF11; o mobile oferece apenas telas de demonstração e não autentica contra a API.

#### Navegação Web

```mermaid
flowchart TD
    Login["Tela de login"] --> Valid{Credenciais válidas?}
    Valid -- Não --> LoginError["Exibir erro de autenticação"]
    LoginError --> Login
    Valid -- Sim --> Profile["Verificar perfil e permissões"]

    Profile -- Administrador --> Admin["Painel administrativo"]
    Admin --> Users["Cadastrar, consultar, atualizar ou excluir usuários"]
    Admin --> Settings["Configurações do sistema"]
    Admin --> Audit["Registros de auditoria"]

    Profile -- Pesquisador --> Researcher["Painel do pesquisador"]
    Researcher --> MyStudies["Meus estudos"]
    MyStudies --> SelectResearchStudy["Listar e selecionar estudo"]
    Researcher --> CreateStudy["Cadastrar estudo"]
    CreateStudy --> ConfigureStudy["Definir critérios, visitas e atividades"]
    SelectResearchStudy --> StudyDetails["Detalhes do estudo"]
    StudyDetails --> ManageCriteria["Consultar ou atualizar critérios"]
    StudyDetails --> ManageVisits["Consultar ou configurar visitas previstas"]
    StudyDetails --> ParticipantHistory["Consultar participantes e histórico"]
    StudyDetails --> Results["Registrar resultados fictícios"]
    StudyDetails --> ResearchIndicators["Painel de indicadores"]
    StudyDetails --> ResearchReport["Gerar relatório do estudo"]

    Profile -- Coordenador --> Coordinator["Painel do coordenador"]
    Coordinator --> LinkedStudies["Estudos vinculados"]
    LinkedStudies --> SelectCoordinatorStudy["Listar e selecionar estudo"]
    SelectCoordinatorStudy --> Recruitment["Recrutamento e candidatos"]
    Recruitment --> Candidate["Cadastrar candidato"]
    Candidate --> Eligibility["Avaliar elegibilidade"]
    Eligibility --> Consent["Registrar consentimento"]
    Consent --> Include["Incluir participante"]
    SelectCoordinatorStudy --> Participants["Participantes incluídos"]
    Participants --> Visits["Agenda de visitas"]
    Visits --> VisitAction["Agendar visita ou registrar realização, ausência ou cancelamento"]
    Participants --> Withdrawal["Registrar retirada"]
    SelectCoordinatorStudy --> CoordinatorIndicators["Painel de indicadores"]
    SelectCoordinatorStudy --> CoordinatorReport["Gerar relatório do estudo"]

    Admin --> Logout["Encerrar sessão"]
    Researcher --> Logout
    Coordinator --> Logout
```

#### Navegação Mobile do participante

```mermaid
flowchart TD
    Login["Tela de login"] --> Valid{Credenciais válidas?}
    Valid -- Não --> LoginError["Exibir erro de autenticação"]
    LoginError --> Login
    Valid -- Sim --> Home["Início do participante"]
    Home --> MyStudies["Meus estudos"]
    MyStudies --> SelectStudy["Selecionar estudo"]
    SelectStudy --> StudyVisits["Visitas do estudo"]
    StudyVisits --> Upcoming["Próximas visitas"]
    StudyVisits --> History["Histórico de comparecimento"]
    Upcoming --> Action["Ação na visita"]
    Action --> Confirm["Confirmar presença prevista"]
    Action --> Reschedule["Solicitar reagendamento"]
    Home --> RequestWithdrawal["Solicitar retirada do estudo"]
    Confirm --> Status["Exibir confirmação ou situação da solicitação"]
    Reschedule --> Status
    RequestWithdrawal --> Status
    Home --> Logout["Encerrar sessão"]
```

Para acessar funções ou dados de um estudo existente, pesquisador e coordenador primeiro selecionam um estudo e só podem consultar estudos aos quais estão vinculados. O pesquisador também pode iniciar o cadastro de um novo estudo a partir do painel. O administrador permanece na área administrativa; esta proposta não concede a ele acesso aos dados dos estudos. No Mobile, o participante consulta apenas os próprios estudos, visitas e solicitações. Conforme o RF19, solicitar reagendamento não altera a visita automaticamente; a aprovação da solicitação não está definida neste fluxo.

### Modelo de domínio implementado

O diagrama resume as entidades persistidas que sustentam o fluxo atual de gestão e recrutamento. Não inclui os módulos de acompanhamento e participante ainda planejados.

```mermaid
classDiagram
    class User {
        UUID id
        String name
        String email
        Role role
        Boolean active
    }
    class Study {
        UUID id
        String title
        String objective
        LocalDate startDate
        LocalDate endDate
        Integer participantLimit
        StudyStatus status
    }
    class StudyCriterion
    class Candidate {
        UUID id
        String code
        String name
        CandidateStatus status
    }
    class CandidateEvaluation {
        UUID id
        EligibilityResult result
        Instant evaluatedAt
    }
    class CandidateCriterionResponse
    class CandidateConsent {
        UUID id
        ConsentDecision decision
        Instant acceptedAt
    }
    class IncludedParticipant {
        UUID id
        Instant includedAt
    }
    class PlannedVisit
    class VisitActivity

    User "1" --> "0..*" Study : responsible
    Study "1" --> "0..*" StudyCriterion : defines
    Study "1" --> "0..*" Candidate : recruits
    Candidate "1" --> "0..*" CandidateEvaluation : evaluated
    CandidateEvaluation "1" --> "0..*" CandidateCriterionResponse : answers
    StudyCriterion "1" --> "0..*" CandidateCriterionResponse : criterion
    Candidate "1" --> "0..1" CandidateConsent : consent
    User "1" --> "0..*" CandidateConsent : registeredBy
    Study "1" --> "0..*" IncludedParticipant : includes
    Candidate "1" --> "0..1" IncludedParticipant : inclusion
    Study "1" --> "0..*" PlannedVisit : plans
    PlannedVisit "1" --> "0..*" VisitActivity : contains
```

O backend persiste os dados do cronograma previsto e a interface web autenticada consome essa API. O modo demonstrativo de RF06 mantém seus dados em memória. `IncludedParticipant` registra a inclusão, não uma entidade completa de conta do participante.

Os diagramas de sequência a seguir representam os fluxos efetivamente implementados quando identificados como web/API. Os diagramas de RF12–RF22 representam o comportamento planejado, ainda não entregue.

### Diagrama de Sequência — Autenticação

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

### Diagrama de Sequência — inclusão de participante
A avaliação de elegibilidade e o consentimento já devem estar registrados. A verificação de vagas e a inclusão devem acontecer na mesma transação para evitar ultrapassar o limite em solicitações simultâneas.


```mermaid
sequenceDiagram
    actor Coordenador
    participant Web as Aplicação Web
    participant API as API REST
    participant Servico as Serviço de Recrutamento
    participant BD as Banco de Dados

    Coordenador->>Web: Solicitar inclusão do candidato
    Web->>API: Enviar identificadores do estudo e candidato
    API->>API: Validar sessão e permissão

    alt Acesso negado
        API-->>Web: Informar acesso negado
        Web-->>Coordenador: Exibir mensagem
    else Acesso autorizado
        API->>Servico: Incluir candidato no estudo
        Servico->>BD: Iniciar transação e bloquear estudo
        BD-->>Servico: Retornar estudo
        Servico->>BD: Consultar candidato, elegibilidade,<br/>consentimento e ocupação das vagas
        BD-->>Servico: Retornar dados

        alt Candidato ou estudo inválido
            Servico->>BD: Reverter transação
            Servico-->>API: Informar vínculo inválido
        else Candidato já incluído
            Servico->>BD: Reverter transação
            Servico-->>API: Informar inclusão existente
        else Elegibilidade não aprovada
            Servico->>BD: Reverter transação
            Servico-->>API: Informar impedimento de elegibilidade
        else Consentimento não registrado
            Servico->>BD: Reverter transação
            Servico-->>API: Informar ausência de consentimento
        else Limite de participantes atingido
            Servico->>BD: Reverter transação
            Servico-->>API: Informar ausência de vagas
        else Inclusão permitida
            Servico->>BD: Registrar inclusão no estudo
            Servico->>BD: Confirmar transação
            BD-->>Servico: Confirmar persistência
            Servico-->>API: Retornar inclusão realizada
        end

        API-->>Web: Retornar resultado
        Web-->>Coordenador: Exibir confirmação ou impedimento
    end
```

### Fluxo web implementado: estudo até inclusão (RF04, RF07–RF11)

O frontend e a API compartilham esse fluxo, incluindo RF06 para sessões autenticadas; o modo demonstrativo de visitas usa dados locais.

```mermaid
sequenceDiagram
    actor Pesquisador
    actor Coordenador
    participant Web as Aplicação Web
    participant API as API REST
    participant DB as PostgreSQL

    Pesquisador->>Web: Cadastrar estudo e critérios
    Web->>API: POST /api/studies e /api/studies/{id}/criteria
    API->>DB: Validar responsável e persistir estudo/critério
    DB-->>API: Dados persistidos
    API-->>Web: Estudo e critérios
    Pesquisador->>Web: Alterar estado para RECRUTAMENTO
    Web->>API: Atualizar estado (RF07)
    API->>DB: Validar transição e atualizar
    DB-->>API: Estado atualizado
    Coordenador->>Web: Cadastrar candidato e avaliar critérios
    Web->>API: Criar candidato e avaliação (RF08–RF09)
    API->>DB: Persistir candidato, respostas e resultado
    DB-->>API: Dados persistidos
    API-->>Web: Candidato e resultado
    Coordenador->>Web: Registrar consentimento simulado
    Web->>API: Registrar aceite (RF10)
    API->>DB: Persistir consentimento
    DB-->>API: Consentimento persistido
    Coordenador->>Web: Confirmar inclusão
    Web->>API: Incluir candidato (RF11)
    API->>DB: Validar elegibilidade, aceite e vagas; incluir em transação
    DB-->>API: Inclusão persistida ou regra de negócio violada
    API-->>Web: Resultado de sucesso ou erro
```
### Diagrama de Sequência — Agendar visita - RF12

```mermaid
sequenceDiagram
    actor Coordenador
    participant Web as Aplicação Web
    participant API as API REST
    participant Servico as Serviço de Visitas
    participant BD as Banco de Dados

    Coordenador->>Web: Selecionar participante, visita, data e horário
    Web->>API: Enviar solicitação de agendamento
    API->>API: Validar sessão e permissão

    alt Acesso negado
        API-->>Web: Informar acesso negado
        Web-->>Coordenador: Exibir mensagem
    else Acesso autorizado
        API->>Servico: Agendar visita
        Servico->>Servico: Validar campos obrigatórios e formatos

        alt Dados inválidos
            Servico-->>API: Informar campos inválidos
        else Dados válidos
            Servico->>BD: Consultar inclusão do participante<br/>e visita prevista no estudo
            BD-->>Servico: Retornar dados

            alt Participante não incluído ou já retirado
                Servico-->>API: Informar impedimento de agendamento
            else Visita não prevista para o estudo
                Servico-->>API: Informar visita inválida
            else Agendamento permitido
                Servico->>BD: Gravar visita agendada
                BD-->>Servico: Retornar agendamento
                Servico-->>API: Confirmar agendamento
            end
        end

        API-->>Web: Retornar resultado
        Web-->>Coordenador: Exibir confirmação ou erro
    end

```
### Diagrama de Sequência - Registrar visita e resultados — RF13 e RF14
São duas operações: o coordenador registra a situação da visita; o pesquisador registra os resultados quando ela foi realizada. Para manter o diagrama compacto, ambos estão representados pelo ator Profissional autorizado, com a permissão verificada em cada operação.

```mermaid
sequenceDiagram
    actor Profissional as Profissional autorizado
    participant Web as Aplicação Web
    participant API as API REST
    participant Servico as Serviço de Acompanhamento
    participant BD as Banco de Dados

    Note over Profissional,BD: RF13 — Coordenador registra a situação da visita

    Profissional->>Web: Informar realização, ausência ou cancelamento
    Web->>API: Enviar registro da visita
    API->>API: Validar sessão e permissão para RF13

    alt Acesso negado
        API-->>Web: Informar acesso negado
    else Acesso autorizado
        API->>Servico: Registrar situação da visita
        Servico->>BD: Consultar visita
        BD-->>Servico: Retornar dados ou ausência de registro

        alt Visita inexistente ou dados inválidos
            Servico-->>API: Informar erro de validação
        else Registro válido
            Servico->>BD: Atualizar situação da visita
            BD-->>Servico: Confirmar atualização
            Servico-->>API: Confirmar registro
        end

        API-->>Web: Retornar resultado
    end

    Web-->>Profissional: Exibir resultado do registro

    Note over Profissional,BD: RF14 — Pesquisador registra resultados em operação própria

    opt Registrar resultados de avaliações
        Profissional->>Web: Informar resultados fictícios
        Web->>API: Enviar resultados vinculados à visita
        API->>API: Validar sessão e permissão para RF14

        alt Acesso negado
            API-->>Web: Informar acesso negado
        else Acesso autorizado
            API->>Servico: Registrar resultados
            Servico->>BD: Consultar situação da visita<br/>e avaliações previstas
            BD-->>Servico: Retornar dados

            alt Visita não realizada
                Servico-->>API: Informar impedimento
            else Avaliação não prevista ou resultados inválidos
                Servico-->>API: Informar erro de validação
            else Resultados válidos
                Servico->>BD: Gravar resultados das avaliações
                BD-->>Servico: Confirmar persistência
                Servico-->>API: Confirmar registro
            end

            API-->>Web: Retornar resultado
        end

        Web-->>Profissional: Exibir confirmação ou erro
    end

```


### Diagrama de Sequência - Solicitar e registrar retirada — RF20 e RF16
O participante solicita a retirada pelo aplicativo. Posteriormente, o coordenador registra sua efetivação. 
```mermaid
sequenceDiagram
    actor Participante
    actor Coordenador
    participant API as API REST
    participant Servico as Serviço de Participação
    participant BD as Banco de Dados

    Note over Participante,BD: RF20 — Solicitação pelo aplicativo mobile

    Participante->>API: Solicitar retirada pelo aplicativo
    API->>API: Validar sessão e acesso à própria participação

    alt Acesso negado
        API-->>Participante: Exibir acesso negado no aplicativo
    else Acesso autorizado
        API->>Servico: Solicitar retirada do estudo
        Servico->>BD: Consultar participação e solicitação existente
        BD-->>Servico: Retornar dados

        alt Participação inexistente ou já encerrada
            Servico-->>API: Informar impedimento
        else Solicitação já registrada
            Servico-->>API: Retornar solicitação existente
        else Solicitação válida
            Servico->>BD: Gravar solicitação de retirada pendente
            BD-->>Servico: Confirmar persistência
            Servico-->>API: Confirmar recebimento da solicitação
        end

        API-->>Participante: Exibir resultado no aplicativo
    end

    Note over Participante,BD: Em outro momento — registro da retirada pelo coordenador

    Coordenador->>API: Consultar solicitações pela aplicação web
    API->>API: Validar sessão e permissão

    alt Acesso negado
        API-->>Coordenador: Exibir acesso negado na aplicação web
    else Acesso autorizado
        API->>Servico: Listar solicitações pendentes
        Servico->>BD: Consultar solicitações pendentes
        BD-->>Servico: Retornar solicitações
        Servico-->>API: Retornar lista
        API-->>Coordenador: Exibir solicitações na aplicação web

        Coordenador->>API: Registrar retirada pela aplicação web
        API->>API: Validar sessão e permissão novamente

        alt Acesso negado
            API-->>Coordenador: Informar acesso negado
        else Acesso autorizado
            API->>Servico: Efetivar retirada solicitada
            Servico->>BD: Iniciar transação e consultar<br/>participação e solicitação com bloqueio
            BD-->>Servico: Retornar situação atual

            alt Solicitação inválida ou retirada já registrada
                Servico->>BD: Reverter transação
                Servico-->>API: Informar situação atual
            else Retirada permitida
                Servico->>BD: Registrar retirada e data<br/>e marcar solicitação como atendida
                Servico->>BD: Confirmar transação
                BD-->>Servico: Confirmar persistência
                Servico-->>API: Confirmar retirada
            end

            API-->>Coordenador: Exibir resultado na aplicação web
        end
    end
```


### Diagrama de Sequência - Cadastrar e configurar estudo — RF04 a RF06
O cadastro do estudo, a definição dos critérios e a configuração das visitas são operações separadas no backend. A web integra RF04, RF05 e RF06; sessões autenticadas persistem visitas e atividades pela API, enquanto a demonstração de RF06 usa dados locais.

```mermaid
sequenceDiagram
    actor Pesquisador
    participant Web as Aplicação Web
    participant API as API REST
    participant Servico as Serviço de Estudos
    participant BD as Banco de Dados

    Pesquisador->>Web: Informar título, objetivo, responsável,<br/>datas e limite de participantes
    Web->>API: Solicitar cadastro do estudo
    API->>API: Validar sessão e permissão

    alt Acesso negado
        API-->>Web: Informar acesso negado
        Web-->>Pesquisador: Exibir mensagem
    else Acesso autorizado
        API->>Servico: Cadastrar estudo
        Servico->>Servico: Validar campos obrigatórios,<br/>datas e limite de participantes

        alt Dados inválidos
            Servico-->>API: Informar erros de validação
            API-->>Web: Retornar erros
            Web-->>Pesquisador: Indicar campos para correção
        else Dados válidos
            Servico->>BD: Gravar estudo em planejamento
            BD-->>Servico: Retornar identificador do estudo
            Servico-->>API: Confirmar cadastro
            API-->>Web: Retornar estudo cadastrado
            Web-->>Pesquisador: Exibir confirmação
        end
    end

    Note over Pesquisador,BD: RF05 e RF06 — Configuração de um estudo já cadastrado

    opt Definir critérios de inclusão e exclusão
        Pesquisador->>Web: Informar critérios do estudo
        Web->>API: Solicitar gravação dos critérios
        API->>API: Validar sessão e permissão

        alt Acesso negado
            API-->>Web: Informar acesso negado
        else Acesso autorizado
            API->>Servico: Definir critérios
            Servico->>BD: Consultar estudo
            BD-->>Servico: Retornar estudo ou ausência de registro
            Servico->>Servico: Validar estudo e critérios

            alt Estudo inexistente ou critérios inválidos
                Servico-->>API: Informar erro de validação
            else Configuração válida
                Servico->>BD: Gravar critérios vinculados ao estudo
                BD-->>Servico: Confirmar persistência
                Servico-->>API: Confirmar gravação
            end

            API-->>Web: Retornar resultado
        end

        Web-->>Pesquisador: Exibir confirmação ou erro
    end

    opt Definir visitas previstas e atividades
        Pesquisador->>Web: Informar visitas e respectivas atividades
        Web->>API: Solicitar gravação da configuração
        API->>API: Validar sessão e permissão

        alt Acesso negado
            API-->>Web: Informar acesso negado
        else Acesso autorizado
            API->>Servico: Definir visitas e atividades
            Servico->>BD: Consultar estudo
            BD-->>Servico: Retornar estudo ou ausência de registro
            Servico->>Servico: Validar estudo, visitas e atividades

            alt Estudo inexistente ou configuração inválida
                Servico-->>API: Informar erro de validação
            else Configuração válida
                Servico->>BD: Gravar visitas previstas e atividades<br/>em uma transação
                BD-->>Servico: Confirmar persistência
                Servico-->>API: Confirmar configuração
            end

            API-->>Web: Retornar resultado
        end

        Web-->>Pesquisador: Exibir confirmação ou erro
    end

```


### Diagrama de Sequência - Confirmar presença ou solicitar reagendamento — RF19
Confirmar presença indica a intenção de comparecer, sem registrar a visita como realizada. Solicitar reagendamento registra um pedido, sem alterar automaticamente a data.

```mermaid
sequenceDiagram
    actor Participante
    participant App as Aplicativo Mobile
    participant API as API REST
    participant Servico as Serviço de Visitas
    participant BD as Banco de Dados

    Note over Participante,BD: Participante já consultou suas visitas pelo RF18

    Participante->>App: Selecionar visita e ação desejada
    App->>API: Enviar confirmação de presença<br/>ou solicitação de reagendamento
    API->>API: Validar sessão e perfil

    alt Acesso negado
        API-->>App: Informar acesso negado
        App-->>Participante: Exibir mensagem
    else Acesso autorizado
        API->>Servico: Processar ação para o participante autenticado
        Servico->>BD: Consultar visita e vínculo com participante
        BD-->>Servico: Retornar dados

        alt Visita inexistente ou pertencente a outro participante
            Servico-->>API: Informar visita indisponível
        else Visita não permite a ação
            Servico-->>API: Informar impedimento
        else Ação permitida
            alt Confirmar presença prevista
                Servico->>BD: Registrar confirmação de presença prevista
                BD-->>Servico: Confirmar persistência
                Servico-->>API: Confirmar intenção de comparecimento
            else Solicitar reagendamento
                Servico->>BD: Consultar solicitação pendente da visita
                BD-->>Servico: Retornar resultado

                alt Já existe solicitação pendente
                    Servico-->>API: Informar solicitação existente
                else Não existe solicitação pendente
                    Servico->>BD: Gravar solicitação de reagendamento
                    BD-->>Servico: Confirmar persistência
                    Servico-->>API: Confirmar recebimento da solicitação
                end
            end
        end

        API-->>App: Retornar resultado
        App-->>Participante: Exibir confirmação ou impedimento
    end

```


### Diagrama de Sequência - Gerar relatório por estudo — RF22
Pesquisador ou coordenador solicita o relatório. O serviço consolida os dados de recrutamento e acompanhamento, e a interface apresenta o resultado.
```mermaid
sequenceDiagram
    actor Usuario as Pesquisador ou Coordenador
    participant Web as Aplicação Web
    participant API as API REST
    participant Servico as Serviço de Relatórios
    participant BD as Banco de Dados

    Usuario->>Web: Selecionar estudo e solicitar relatório
    Web->>API: Solicitar relatório do estudo
    API->>API: Validar sessão e permissão

    alt Acesso negado
        API-->>Web: Informar acesso negado
        Web-->>Usuario: Exibir mensagem
    else Acesso autorizado
        API->>Servico: Gerar relatório por estudo
        Servico->>BD: Consultar estudo
        BD-->>Servico: Retornar estudo ou ausência de registro

        alt Estudo inexistente
            Servico-->>API: Informar estudo não encontrado
            API-->>Web: Retornar erro
            Web-->>Usuario: Exibir mensagem
        else Estudo encontrado
            Servico->>BD: Consultar dados de recrutamento<br/>e acompanhamento do estudo
            BD-->>Servico: Retornar candidatos, inclusões,<br/>retiradas e situações das visitas

            Servico->>Servico: Consolidar indicadores de recrutamento<br/>e acompanhamento

            alt Sem registros de recrutamento e acompanhamento
                Servico->>Servico: Preparar relatório com contagens zeradas<br/>e indicação de ausência de registros
            else Existem registros
                Servico->>Servico: Preparar relatório com dados consolidados
            end

            Servico-->>API: Retornar relatório
            API-->>Web: Retornar dados do relatório
            Web-->>Usuario: Apresentar relatório por estudo
        end
    end

```

Detalhes adicionais: [README da Release 1](releases/release1/README.md), [README do backend](backend/README.md), [README web](web/README.md), [README mobile](mobile/README.md) e [Organização e padrões](docs/organizacao-e-padroes.md).

## 3. Funcionalidades desenvolvidas

Situação consolidada em 10/11/2026 a partir do código e da documentação dos módulos consultados, incluindo a integração web de RF06 no merge `dd659cd`. **Concluído** significa disponível no escopo indicado; **Parcial** indica limitação relevante; **Não implementado** indica que não há funcionalidade confirmada.

| RF | Comportamento esperado | Interface | Situação documental |
|---|---|---|---|
| RF01 | Gerenciar usuários nos quatro perfis | Web/API | **Concluído:** cadastro, listagem, busca, atualização e desativação lógica; restrito ao Administrador. |
| RF02 | Autenticar e encerrar sessão | Web/API; mobile demo | **Parcial:** login JWT e logout local na web; o servidor não revoga tokens. Mobile usa autenticação simulada. |
| RF03 | Restringir funcionalidades por perfil | Web/API | **Parcial:** API e rotas/menus/ações web aplicam permissões; participante não tem fluxo funcional no mobile. |
| RF04 | Cadastrar e consultar estudos | Web/API | **Concluído:** cadastro, listagem paginada, busca e atualização; valida responsável, datas e limite. |
| RF05 | Definir critérios de inclusão/exclusão | Web/API | **Concluído:** cadastro, consulta, edição e ordenação de critérios por estudo. |
| RF06 | Definir visitas previstas e atividades | Web/API | **Concluído no fluxo autenticado:** a interface lista, cria e atualiza visitas e atividades pela API persistente. O modo demonstrativo usa dados locais; não foi identificado teste E2E dedicado para o ciclo UI/API. |
| RF07 | Gerenciar estado do estudo | Web/API | **Concluído:** transições sequenciais validadas e protegidas por perfil; testes válidos e inválidos. |
| RF08 | Cadastrar candidatos | Web/API | **Concluído:** coordenador cadastra; pesquisadores/coordenadores consultam dados integrados à API. |
| RF09 | Avaliar elegibilidade | Web/API | **Concluído:** registrar respostas por critério, calcular resultado e consultar histórico pela API. |
| RF10 | Registrar consentimento simulado | Web/API | **Concluído:** registrar e consultar aceite fictício; não equivale a consentimento legal. |
| RF11 | Incluir candidato elegível respeitando vagas | Web/API | **Concluído:** inclusão persistida e transacional; valida elegibilidade mais recente, aceite, vínculo, duplicidade e limite. |
| RF12 | Agendar visitas individuais | Web | **Não implementado** |
| RF13 | Registrar realização, ausência ou cancelamento | Web | **Não implementado** |
| RF14 | Registrar resultados fictícios das avaliações | Web | **Não implementado** |
| RF15 | Consultar histórico de visitas e avaliações | Web | **Não implementado** |
| RF16 | Registrar retirada de participante | Web | **Não implementado** |
| RF17 | Consultar estudos em que participante está incluído | Mobile | **Protótipo apenas:** exibe dados simulados, não dados da API. |
| RF18 | Exibir próximas visitas e histórico de comparecimento | Mobile | **Protótipo apenas:** telas e dados simulados. |
| RF19 | Confirmar presença ou solicitar reagendamento | Mobile | **Não implementado como fluxo integrado** |
| RF20 | Solicitar retirada voluntária | Mobile | **Não implementado como fluxo integrado** |
| RF21 | Exibir painel de indicadores | Web | **Não implementado** |
| RF22 | Gerar relatório por estudo | Web | **Não implementado** |

Os requisitos RF12–RF22 continuam fora do fluxo integrado registrado nesta versão. O requisito surpresa será definido pela professora durante a Release 3.

### Capturas e exemplos de uso

**Capturas da implementação:** as 22 capturas web de sucesso e erro/validação de RF01–RF11 estão versionadas em [releases/release1/imagens/](releases/release1/imagens/) e apresentadas na [seção 3 da Release 1](releases/release1/README.md#3-funcionalidades-entregues-e-evidências-das-interfaces), com dados fictícios. Protótipos e telas com mocks não comprovam integração com o backend.

| Fluxo | Exemplo de sucesso a capturar | Exemplo de erro/validação a capturar |
|---|---|---|
| RF01 — Usuários | Usuário criado e exibido na listagem | Campo inválido ou e-mail duplicado |
| RF02 — Login web | Sessão após login bem-sucedido | Credenciais inválidas |
| RF03 — Permissões web | Acesso autorizado por perfil | Acesso negado/rota bloqueada |
| RF04 — Estudos | Estudo cadastrado e listado | Campo obrigatório inválido ou responsável inválido |
| RF05–RF11 — Recrutamento web | Critério, candidato, avaliação, consentimento e inclusão concluídos | Elegibilidade/consentimento ausente, duplicidade ou limite de vagas |
| Mobile (protótipo) | Telas navegáveis com dados de demonstração | Validação de login ou estados vazios/erro simulados; não comprova integração à API |

Para novas capturas, seguir o padrão de caminhos relativos já usado na Release 1, por exemplo:

```markdown
![descrição do cenário demonstrado](caminho/para/captura.png)
```

**Estado das evidências:** as capturas web de RF01–RF11 já estão disponíveis na pasta da Release 1. Capturas do aplicativo mobile executando em dispositivo/emulador ainda precisam ser vinculadas; os protótipos existentes devem continuar identificados como demonstrativos.

## 4. Stack tecnológico

Stack escolhida: **Java + React**, correspondente à Stack A do enunciado. As versões JavaScript vêm dos manifests/lockfiles; as versões do backend, do `pom.xml` e do container PostgreSQL.

| Área | Tecnologia | Situação / versão |
|---|---|---|
| Backend | Java 21, Spring Boot 3.3.5, Lombok | API REST organizada por domínios e camadas |
| Persistência | Spring Data JPA / Hibernate 6.5.3, PostgreSQL 16 | PostgreSQL via `postgres:16-alpine`; JDBC 42.7.14; porta local 5433 |
| Migrações | Flyway 10.10.0 | Migrations aplicadas no startup; Hibernate usa `ddl-auto: validate` |
| Segurança | Spring Security 6.3.4, JJWT 0.11.5, BCrypt | JWT stateless; logout limpa sessão no cliente, sem revogação no servidor |
| Web | React 19.3.1, TypeScript 5.9.3, Vite 8.3.4 | Tailwind CSS 4.3.3, React Router 7.18.4 |
| Mobile | Expo ~58.0.16, React Native 0.88.0, React 19.3.0, TypeScript ~6.0.3 | Aplicativo demonstrativo, ainda sem integração com a API |
| API | Springdoc OpenAPI 2.6.0 | Swagger UI e endpoint JSON OpenAPI |
| Testes backend | JUnit 5, Mockito, AssertJ, Spring MVC Test | `spring-boot-starter-test` e Spring Security Test |
| Testes web | Vitest 5.0.5, jsdom 30.1.3, Testing Library | Também inclui testes com `node:test` |
| Testes mobile | Jest ~30.5.2, React Native Testing Library 14.1.0 | Jest preset `jest-expo` |
| Cobertura backend | JaCoCo 0.8.12 | Gate mínimo de 80% de linhas no bundle configurado |
| Build backend | Maven | Não há Maven Wrapper versionado no repositório |
| Ambiente JavaScript | Node.js 24 ou superior e npm | Versão de referência em `web/.nvmrc`; lockfiles npm versionados |
| Lint / CI | ESLint 10.13.0; GitHub Actions | Workflow de CI para web e backend |
| Containers | Docker Compose | PostgreSQL 16; backend e web executados fora de containers |
| Gestão / versionamento | Azure DevOps / GitHub | Backlog de sprint / código e revisão |

O relatório JaCoCo agregado atual mede 89% de linhas; consulte [Testes e cobertura](#6-testes-e-cobertura) para o escopo e as limitações da medição.

### Pré-requisitos do ambiente

- Git e acesso ao repositório da equipe.
- JDK 21 e Maven disponíveis no `PATH`.
- Node.js 24 ou superior e npm. `web/.nvmrc` indica a versão de referência; não é necessário trocar uma versão superior já instalada.
- Docker com Docker Compose disponível e em execução, caso o banco seja executado em container.
- Para testar o mobile nativo: emulador ou dispositivo físico compatível com o projeto Expo. Isso não é necessário para executar backend e web.
- Integração mobile com API ainda não disponível; acesso de rede entre dispositivo/emulador e backend será necessário quando esse fluxo for implementado.

A publicação em lojas de aplicativos não é necessária: o aplicativo deve executar em emulador ou dispositivo, conforme o enunciado.

## 5. Instalação e execução

> Os comandos abaixo correspondem aos manifests e à configuração atuais. O mobile executa como protótipo com dados simulados; não consome a API. Os resultados de testes registrados não substituem a validação de uma instalação em clone limpo.

Antes dos passos abaixo, obtenha o código, caso ainda não tenha o repositório:

```bash
git clone https://github.com/leonardo-istamilo/ClinicalStudyPB.git
cd ClinicalStudyPB
```

As tags de release devem ser usadas quando estiverem publicadas no repositório.

### 5.1 Verificar os pré-requisitos

No Windows, abra o Docker Desktop e execute na raiz do repositório:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\verificar-prerequisitos.ps1
```

O [script](scripts/verificar-prerequisitos.ps1) verifica Java/JDK 21, Node.js 24 ou superior, Git, npm, Maven, Java usado pelo Maven, Docker Compose e acesso ao Docker Engine. Para ferramentas sem versão obrigatória declarada pelo projeto, informa a versão disponível. Ele não instala programas nem inicia o banco.

- `OK`: requisito disponível e compatível com a regra verificada.
- `FALTA`: comando ausente do `PATH` ou indisponível; para Docker Engine, confira se o Docker Desktop está em execução.
- `AJUSTAR`: versão diferente da exigida ou não identificada.

O código de saída é `0` quando todas as verificações passam e `1` quando há pendências. Docker é necessário para o fluxo Compose abaixo; PostgreSQL 16 local é uma alternativa. `ExecutionPolicy Bypass` vale somente para esse processo PowerShell.

Se faltarem ferramentas, instale JDK 21, Maven e Node.js 24 ou superior, adicione seus executáveis ao `PATH` e configure `JAVA_HOME` para a pasta do JDK. O repositório não possui Maven Wrapper. Após instalar ou alterar o `PATH`, feche e reabra o IDE/terminal e repita a verificação. Siga os pré-requisitos e os passos de instalação desta seção. O arquivo de registro local anteriormente citado não está disponível neste clone.

Em outros sistemas, confira `git --version`, `java -version`, `javac -version`, `mvn -version`, `node --version`, `npm --version`, `docker version` e `docker compose version`, seguindo os mesmos requisitos.

### 5.2 Configurar ambiente e banco

O banco PostgreSQL roda em container, definido no `docker-compose.yml` da raiz (não há Dockerfile: o Compose usa a imagem oficial `postgres:16-alpine`).

1. Iniciar o banco **a partir da raiz do repositório** (onde está o `docker-compose.yml`), com o Docker em execução:

```bash
docker compose up -d
docker compose ps
```

O serviço `db` deve ficar com a situação `healthy`.

**Variáveis de ambiente:**

| Variável | Quem usa | Padrão |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Docker Compose | `clinicalstudypb`, `clinical`, `clinical` |
| Mapeamento de porta | Docker Compose | `5433` no host para `5432` no container; definido no `docker-compose.yml` |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Backend | `jdbc:postgresql://localhost:5433/clinicalstudypb`, `clinical`, `clinical` |
| `JWT_SECRET` | Backend (segredo de assinatura do token) | valor de desenvolvimento no código; definir um próprio fora do desenvolvimento |
| `SERVER_PORT` | Backend | `8080` |
| `CORS_ORIGINS` | Backend (origens liberadas, separadas por vírgula) | `http://localhost:5173,http://localhost:3000,http://localhost:8081` |
| `SEED_ENABLED`, `SEED_PASSWORD` | Backend (dados de demonstração) | `true`, `Senha@123` |

O Spring Boot não carrega `.env` automaticamente só por sua presença no diretório. Os padrões acima dispensam o arquivo; para alterar um valor, exportar a variável no processo do backend ou configurá-la na IDE (no IntelliJ: *Run → Edit Configurations → Environment variables*).

**Conflito de porta:** o Compose publica PostgreSQL na porta 5433 do host e encaminha para a 5432 do container. Se alterar a porta publicada, ajuste também `DB_URL` no ambiente do backend.

**Migrações e dados de demonstração:** as 13 migrations Flyway em `backend/src/main/resources/db/migration` são aplicadas automaticamente ao iniciar o backend. O `DataSeeder` cria contas fictícias para os quatro perfis, caso não existam; pode ser desabilitado com `SEED_ENABLED=false`. Não há estudos nem candidatos de exemplo carregados.

Para recriar o banco do zero (apaga os dados): `docker compose down -v` seguido de `docker compose up -d`.

### 5.3 Iniciar o backend

Com o banco em execução, inicie o backend em um terminal:

```powershell
cd backend
mvn spring-boot:run
```

Alternativa pela IDE: executar `ClinicalStudyPbApplication`.

**URL/porta da API:** `http://localhost:8080` (configurável por `SERVER_PORT`). Swagger UI: `http://localhost:8080/swagger-ui.html`. No startup, Flyway aplica as migrations e o `DataSeeder` cria as contas demonstrativas.

### 5.4 Iniciar a aplicação web

Em outro terminal, partindo da raiz do repositório:

```powershell
cd web
npm.cmd ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run dev
```

Os comandos acima são para PowerShell; `npm.cmd` evita depender da política de execução de scripts `.ps1`. Em Bash, use `npm ci`, copie o exemplo com `test -f .env.local || cp .env.example .env.local` e execute `npm run dev`. A cópia condicional preserva configurações existentes.

Abra a URL informada pelo Vite, normalmente `http://localhost:5173/login`. A URL da API é configurada por `VITE_API_BASE_URL` (padrão `http://localhost:8080`); ajuste o CORS do backend se a origem web mudar. Mantenha os terminais do backend e da web abertos durante o uso; `Ctrl+C` encerra cada processo.

Para integração com a API, consulte a [seção 7](#7-documentação-da-api) e a [referência da API no README do backend](backend/README.md#referência-da-api).

### 5.5 Iniciar o aplicativo mobile

Para executar o protótipo mobile, em outro terminal:

```bash
cd mobile
npm ci
npx expo start
```

Use as opções do Expo para iniciar Android (`a`), iOS (`i`, em macOS) ou abrir o QR code em dispositivo compatível. O app exibe telas de login, estudos e visitas com dados simulados; autenticação, conteúdo e ações não são conectados ao backend nesta versão.

Pré-requisitos para teste nativo: emulador/dispositivo e as ferramentas de plataforma do Expo (Android Studio para Android; Xcode para iOS).

### 5.6 Credenciais fictícias de demonstração

As contas abaixo são criadas pelo `DataSeeder` na inicialização do backend (se `SEED_ENABLED` não for `false`). São exclusivamente fictícias e destinadas a desenvolvimento e demonstração.

| Perfil | Login fictício carregado no seed | Senha de demonstração |
|---|---|---|
| Administrador | `admin@clinicalstudypb.local` | `Senha@123` |
| Pesquisador | `pesquisador@clinicalstudypb.local` | `Senha@123` |
| Coordenador | `coordenador@clinicalstudypb.local` | `Senha@123` |
| Participante | `participante@clinicalstudypb.local` | `Senha@123` |

A senha pode ser alterada com `SEED_PASSWORD` antes da primeira inicialização. Estudos e candidatos de exemplo não são carregados; use a interface web para cadastrar o primeiro estudo e os candidatos fictícios.

### 5.7 Verificar a execução

Conforme relato registrado em 10/11/2026, a instalação local em Windows foi confirmada com JDK 21.0.13, Maven 3.10.0, Node.js 26.13.0, npm 11.20.0 e Docker Compose 5.7.0: backend iniciado, 13 migrations aplicadas e web disponível. O usuário confirmou login com e-mail/senha e simulações pela interface. Os cenários individuais das simulações não foram detalhados; esse relato não substitui testes automatizados ou validação do mobile. O arquivo de registro local anteriormente citado não está disponível neste clone; vincular a evidência quando for disponibilizada.

- Fazer login na web com as contas fictícias e verificar permissões por perfil.
- Exercitar RF01–RF11, em especial estudo, critérios, estado, visitas previstas, candidato, avaliação, consentimento e inclusão. Em RF06, usar sessão autenticada para verificar leitura/gravação pela API; a demonstração utiliza dados locais.
- Testar validações e respostas da API (400, 401, 403, 404, 409 e 422) no Swagger.
- Reiniciar o backend e confirmar que os registros persistidos permanecem no PostgreSQL.
- Abrir o mobile e validar o fluxo demonstrativo; não considerar isso um teste de integração com a API.

## 6. Testes e cobertura

O [histórico de testes por sprint](docs/qa/README.md) reúne cenários, resultados de cada sprint e evidências das rodadas, incluindo as reprovações e revalidações da Sprint 3. Atualize-o a cada rodada de testes e no fechamento da sprint; resultados sem histórico permanecem em branco. Os registros datados abaixo foram preservados como referência das execuções anteriores.

### Estratégia e situação

| Nível | O que verificar | Situação comprovada |
|---|---|---|
| Unitários/backend | Serviços e regras de usuários, estudos, critérios, recrutamento, elegibilidade, consentimento e inclusão | JUnit/Mockito; incluídos na execução `verify` abaixo |
| API/backend | Controllers e segurança via Spring MVC Test | Testes de API usam autorização real, mas dependências de serviço/repositório simuladas; não são E2E com PostgreSQL |
| Componentes e contratos web | Formulários, interações, permissões, API/erros e validações | 211 testes Vitest + 59 `node:test` aprovados no merge `dd659cd` (270 no total) |
| Componentes mobile | Login e telas de estudos/visitas | 21 testes aprovados em 4 suítes; fluxos usam mocks |
| E2E web/mobile | Fluxos completos com serviços reais | Não há execução E2E automatizada registrada |
| CI | Workflow GitHub Actions | Workflow de web/backend existente; execução vinculada a release/commit não registrada aqui |

### Comandos de teste

Backend Maven. Para executar somente os testes de transição de estados:

```powershell
mvn -f backend\pom.xml "-Dtest=StudyStatusServiceTest" test
```

Para executar os testes de cadastro de candidatos e permissões da API:

```powershell
mvn -f backend\pom.xml "-Dtest=CandidateServiceTest,CandidateApiTest" test
```

Para executar toda a suíte e verificar a cobertura (requer Java 21 e Maven; não há Maven Wrapper versionado):

```powershell
mvn -f backend\pom.xml "-DforkCount=1" verify
```

Última execução registrada nesta máquina em 09/11/2026: 241 testes, 241 aprovados, 0 falhos e 0 ignorados; `BUILD SUCCESS`. O parâmetro `forkCount=1` limita memória no ambiente local.

**Web** (`web/`, Node 24):

```bash
nvm use
npm ci
npm run lint   # ESLint
npm test       # Vitest + node:test
npm run build  # tsc + vite build
```

Resultado da execução em checkout isolado do merge `dd659cd`: 211 testes Vitest + 59 Node (270 no total), lint e build aprovados. Essa validação cobre o commit integrado, não a tag formal `release1`.

**Mobile** (`mobile/`), após `npm ci`:

```bash
npm run lint
npm run test:ci
```

Resultado registrado em `mobile/README.md`: 4 suítes, 21 testes aprovados; 90% de cobertura de linhas. Usa dados/autenticação simulados, não valida integração com a API. Os resultados web/mobile são os últimos registrados nos seus READMEs; não foram reexecutados nesta atualização.

### Cobertura mínima

O enunciado estabelece a referência de **pelo menos 80% das linhas do código de negócio do backend**, excluindo código gerado e configurações. Para não confundir pacotes inteiros (que incluem DTOs e controllers) com serviços de negócio, a execução complementar de 11/11/2026 apresenta os dois recortes relacionados:

- **Oito serviços relacionados às contribuições de Leonardo:** 269/291 linhas (**92,44%**), no mesmo recorte que tinha 230/291 (79,04%) em 10/11. Foram acrescentados nove testes de `VisitActivityService`, sem alterar código de produção nem excluir essa classe da medição.
- **Dez serviços dos pacotes de negócio `auth`, `user`, `study`, `criteria`, `candidate` e `visit`:** 315/337 linhas (**93,47%**). Inclui os oito serviços anteriores, `AuthService` e `UserService`; exclui controllers, DTOs, entidades, repositories, segurança e configurações. É uma medição explícita da camada de serviços; não uma declaração de cobertura de toda classe que possa conter lógica de negócio.
- **Backend agregado:** 630/652 linhas (**96,63%**). O gate agregado do POM passou; ele continua distinto dos recortes acima.

A suíte aprovou **250 testes**, sem falhas, erros ou ignorados. [Resultados, fontes testadas e XML/HTML](releases/release1/evidencias/testes-leonardo-20261111/README.md) e [registro da execução](releases/release1/evidencias/testes-leonardo-20261111/execucao.md). A execução usa o commit-base `9aa91f5` mais o novo teste local preservado em snapshot com hashes; não deve ser atribuída apenas ao commit-base nem à tag ainda não definida.

**Registro histórico de 09/11/2026:** o cálculo anterior considerou todos os arquivos dos pacotes de domínio, excluindo `config`, `security`, `exception` e a classe de entrada:

**454 de 524 linhas cobertas (86,6%)**, acima da meta de 80%. O gate JaCoCo de 80% também está configurado no `pom.xml` e passou no `verify`. O agregado total do backend foi 589/659 linhas (89,4%; mostrado como 89% no HTML). Os relatórios HTML e de teste são gerados em `backend/target/site/jacoco/` e `backend/target/surefire-reports/`.

| Indicador da verificação local | Resultado |
|---|---|
| Commit verificado | `8111941a830e6d5e767a6b967ac89558a854630d` (código; documentação posteriormente alterada) |
| Data e ambiente | 09/11/2026; Windows; Java 21 |
| Testes backend | 241 / 241 / 0 / 0 |
| Cobertura dos pacotes de domínio indicados acima | 454 / 524 linhas; 86,6% |
| Cobertura agregada do backend | 589 / 659 linhas; 89,4% |
| Comparação histórica com 80% | Acima de 80% no recorte de pacotes; não equivale à medição isolada dos serviços descrita acima |
| Relatórios | `backend/target/surefire-reports/` e `backend/target/site/jacoco/` |
| CI vinculado ao commit | Não registrado |

Os resultados são locais e não estão vinculados à tag `release1`. Os relatórios podem ser publicados como artefatos de CI quando houver uma execução do commit de release.

### Limites da validação de integração

Na execução de 09/11/2026, `mvn verify` passou com 241 testes e o gate JaCoCo. Os testes MVC exercitam rotas e regras de autorização, mas não substituem uma validação manual/E2E contra PostgreSQL.

## 7. Documentação da API

A API REST do backend é documentada em **OpenAPI** e disponibilizada no Swagger UI. A aplicação web consome os endpoints de usuários, estudos e recrutamento; o app mobile ainda não está integrado. Os contratos, métodos, regras, permissões e respostas de erro estão descritos no [README do backend](backend/README.md#referência-da-api).

| Informação | Valor |
|---|---|
| URL base da API | `http://localhost:8080` (desenvolvimento; porta configurável por `SERVER_PORT`) |
| URL do Swagger UI | `http://localhost:8080/swagger-ui.html` |
| URL/arquivo da especificação OpenAPI | `http://localhost:8080/v3/api-docs` (JSON, gerada pela aplicação) |
| Estratégia de autenticação | Login em `POST /api/auth/login`; enviar o token JWT como Bearer no cabeçalho `Authorization` |
| Referência de endpoints e permissões | [README do backend](backend/README.md#referência-da-api) |

### Como autenticar no Swagger

1. Abrir `POST /api/auth/login`, clicar em *Try it out* e enviar, por exemplo, `{"email":"admin@clinicalstudypb.local","password":"Senha@123"}`.
2. Copiar o campo `token` da resposta.
3. Clicar em **Authorize** e seguir o formato solicitado pelo Swagger para autenticação Bearer.

A resposta do login traz também `type`, `expiresAt` (data e hora de expiração do token) e os dados do usuário logado. Não há endpoint de logout nem refresh token: o encerramento de sessão consiste em descartar o token no cliente.

### Endpoints principais e permissões

| Método | Rota | Descrição | Perfis autorizados |
|---|---|---|---|
| POST | `/api/auth/login` | Autenticar e obter o token | Público |
| GET | `/api/auth/me` | Dados do usuário logado | Qualquer autenticado |
| POST | `/api/users` | Cadastrar usuário | Administrador |
| GET | `/api/users` | Listar usuários (paginado) | Administrador |
| GET | `/api/users/{id}` | Buscar usuário | Administrador |
| PUT | `/api/users/{id}` | Atualizar usuário | Administrador |
| DELETE | `/api/users/{id}` | Desativar usuário (exclusão lógica) | Administrador |
| POST | `/api/studies` | Cadastrar estudo | Administrador, Pesquisador |
| GET | `/api/studies` | Listar estudos (paginado) | Administrador, Pesquisador, Coordenador |
| GET | `/api/studies/{id}` | Buscar estudo | Administrador, Pesquisador, Coordenador |
| PUT | `/api/studies/{id}` | Atualizar estudo | Administrador, Pesquisador |

A API também possui endpoints para critérios (RF05), transições de estado (RF07), candidatos, avaliações de elegibilidade, consentimento e inclusão (RF08–RF11), além de visitas e atividades previstas (RF06). Consulte o Swagger UI ou a [referência completa do backend](backend/README.md#referência-da-api) para os métodos e permissões de cada rota. O perfil Participante ainda não possui endpoints próprios.

### Regras de negócio principais

- E-mail de usuário único, salvo em minúsculas; senha de 8 a 72 caracteres, armazenada apenas como hash BCrypt e nunca retornada.
- Usuário desativado não consegue autenticar nem usar um token já emitido.
- O responsável por um estudo deve ser um usuário Pesquisador ativo.
- Data de término do estudo não pode ser anterior à de início; o limite de participantes deve ser maior que zero.
- O estudo é criado sempre com o estado `PLANEJAMENTO`; a atualização não altera o estado.

### Respostas de erro e paginação

Todos os erros seguem o formato `{timestamp, status, error, message, path, details}`, com `details` (campo e mensagem) nos erros de validação.

| Status | Significado |
|---|---|
| 400 | Dados inválidos ou requisição malformada |
| 401 | Credenciais inválidas no login, ou token ausente, inválido ou expirado |
| 403 | Perfil sem permissão para a operação |
| 404 | Recurso não encontrado |
| 409 | Conflito (e-mail já cadastrado) |
| 422 | Regra de negócio violada (por exemplo, datas incoerentes ou responsável inválido) |
| 500 | Erro inesperado no servidor |

As listagens aceitam `page` (inicia em 0), `size` (padrão 20, máximo 100) e `sort` (`campo,asc` ou `campo,desc`), e respondem com `content`, `page`, `size`, `totalElements` e `totalPages`.

## 8. Releases e histórico de entregas

O README da Release 1 está disponível no caminho exigido. As Releases 2 e 3 têm apenas arquivos-placeholder para manter os links navegáveis; eles não documentam nem confirmam entregas.

| Entrega | Documento | Tag exigida | Situação |
|---|---|---|---|
| Release 1 | [README da Release 1](releases/release1/README.md) | `release1` | Documentada; tag/publicação não confirmadas |
| Release 2 | [README da Release 2](releases/release2/README.md) | `release2` | Placeholder; entrega não documentada/publicada |
| Release 3 | [README da Release 3](releases/release3/README.md) | `release3` | Placeholder; entrega não documentada/publicada |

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

## 9. Documentação do projeto

- [README principal](README.md)
- [Template de pull request](.github/PULL_REQUEST_TEMPLATE.md)
- [Organização e padrões de desenvolvimento](docs/organizacao-e-padroes.md)
- [Padronização de commits](docs/padronizacao_commit.md)
- [README do protótipo web — dashboard e estudos](docs/prototipos/web-dashboard/README.md)
- [README do protótipo web — usuários](docs/prototipos/web-usuarios/README.md)
- [Instruções para agentes do módulo mobile](mobile/AGENTS.md)
- [README do módulo mobile](mobile/README.md)
- [README do módulo web](web/README.md)
