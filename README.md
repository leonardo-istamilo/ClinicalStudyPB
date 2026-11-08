# ClinicalStudyPB — Sistema de Gestão de Estudos Clínicos

Projeto acadêmico de **Engenharia de Software II — 2026.2**, da Universidade Estadual da Paraíba (UEPB).

> **Situação da documentação — 19/10/2026:** estrutura inicial do monorepo e organização de pacotes iniciadas, conforme informado pela equipe. Este README reúne o escopo, a arquitetura proposta e o planejamento da entrega. A conclusão dos requisitos, versões, comandos de execução e evidências ainda depende de validação no código do projeto. Diagramas representam o projeto previsto e devem acompanhar sua implementação.

> **Atualização do backend — 25/10/2026:** a API da Sprint 1 (usuários, autenticação JWT, autorização por perfil e estudos) está implementada, com migrações Flyway, Swagger e dados de demonstração. A execução foi validada em ambiente local de desenvolvimento. Web e mobile ainda não têm situação confirmada neste documento.

## Sumário

- [ClinicalStudyPB — Sistema de Gestão de Estudos Clínicos](#clinicalstudypb--sistema-de-gestão-de-estudos-clínicos)
  - [1. Apresentação e escopo do sistema](#1-apresentação-e-escopo-do-sistema)
    - [Perfis de usuários](#perfis-de-usuários)
    - [Funcionalidades principais](#funcionalidades-principais)
    - [Matriz inicial de permissões](#matriz-inicial-de-permissões)
    - [Equipe](#equipe)
  - [2. Arquitetura utilizada](#2-arquitetura-utilizada)
    - [Organização e comunicação](#organização-e-comunicação)
    - [Decisões iniciais](#decisões-iniciais)
    - [Estrutura de pastas proposta (não definitivo)](#estrutura-de-pastas-proposta-não-definitivo)
    - [Pacotes e camadas do backend](#pacotes-e-camadas-do-backend)
    - [Casos de uso](#casos-de-uso)
    - [Fluxo de navegação](#fluxo-de-navegação)
      - [Navegação Web](#navegação-web)
      - [Navegação Mobile do participante](#navegação-mobile-do-participante)
    - [Modelo de domínio conceitual (EM BREVE)](#modelo-de-domínio-conceitual-em-breve)
    - [Diagrama de sequência — Autenticação](#diagrama-de-sequência--autenticação)
    - [Diagrama de Sequência — inclusão de participante](#diagrama-de-sequência--inclusão-de-participante)
    - [Diagrama de Sequência — Agendar visita - RF12](#diagrama-de-sequência--agendar-visita---rf12)
    - [Diagrama de Sequência - Registrar visita e resultados — RF13 e RF14](#diagrama-de-sequência---registrar-visita-e-resultados--rf13-e-rf14)
    - [Diagrama de Sequência - Solicitar e registrar retirada — RF20 e RF16](#diagrama-de-sequência---solicitar-e-registrar-retirada--rf20-e-rf16)
    - [Diagrama de Sequência - Cadastrar e configurar estudo — RF04 a RF06](#diagrama-de-sequência---cadastrar-e-configurar-estudo--rf04-a-rf06)
    - [Diagrama de Sequência - Confirmar presença ou solicitar reagendamento — RF19](#diagrama-de-sequência---confirmar-presença-ou-solicitar-reagendamento--rf19)
    - [Diagrama de Sequência - Gerar relatório por estudo — RF22](#diagrama-de-sequência---gerar-relatório-por-estudo--rf22)
    - [Diagrama de Sequência Pendente 1](#diagrama-de-sequência-pendente-1)
    - [Diagrama de Sequência Pendente 2](#diagrama-de-sequência-pendente-2)
    - [Diagrama de Sequência Pendente 3](#diagrama-de-sequência-pendente-3)
  - [3. Funcionalidades desenvolvidas](#3-funcionalidades-desenvolvidas)
    - [Capturas e exemplos de uso](#capturas-e-exemplos-de-uso)
  - [4. Stack tecnológico](#4-stack-tecnológico)
    - [Pré-requisitos do ambiente](#pré-requisitos-do-ambiente)
  - [5. Instalação e execução (APENAS MODELO - PROJETO AINDA NÃO SUFICIENTEMENTE IMPLEMENTADO)](#5-instalação-e-execução-apenas-modelo---projeto-ainda-não-suficientemente-implementado)
    - [5.1 Obter o código](#51-obter-o-código)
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
  - [7. Documentação da API (APENAS MODELO - PROJETO AINDA NÃO SUFICIENTEMENTE IMPLEMENTADO)](#7-documentação-da-api-apenas-modelo---projeto-ainda-não-suficientemente-implementado)
  - [8. Releases e histórico de entregas (MODELO PARA PREENCHIMENTO)](#8-releases-e-histórico-de-entregas-modelo-para-preenchimento)
    - [Conteúdo de cada release](#conteúdo-de-cada-release)
    - [Referência acadêmica](#referência-acadêmica)
  - [9. Documentação do projeto](#9-documentação-do-projeto)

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

### Matriz inicial de permissões

A matriz abaixo é uma proposta inicial alinhada aos perfis e requisitos funcionais. Aplica o princípio do **menor privilégio**: cada perfil recebe acesso às funções necessárias ao seu trabalho. As permissões devem ser aplicadas também na API, não apenas nas telas.

**Legenda:** `C` = cadastrar/registrar; `L` = listar/consultar; `A` = alterar/atualizar; `E` = excluir; `—` = sem acesso.

| Requisito / funcionalidade | Administrador | Pesquisador | Coordenador | Participante |
|---|---|---|---|---|
| **RF01 — Gerenciar usuários e perfis** | C/L/A/E | — | — | — |
| **RF02 — Entrar e encerrar sessão** | Entrar/sair | Entrar/sair | Entrar/sair | Entrar/sair |
| **RF03 — Controle de acesso** | Gerencia perfis | Conforme perfil | Conforme perfil | Conforme perfil |
| **RF04 — Cadastrar e consultar estudos** | — | C/L | L | — |
| **RF05 — Definir critérios de inclusão e exclusão** | — | C/L/A | L | — |
| **RF06 — Definir visitas previstas e atividades** | — | C/L/A | L | — |
| **RF07 — Gerenciar estado do estudo** | — | L/A | L/A* | — |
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
| Migrações versionadas com **Flyway** | Reproduzir o esquema do banco entre ambientes; scripts em `backend/src/main/resources/db/migration`, aplicados automaticamente na inicialização, com o Hibernate apenas validando o esquema (`ddl-auto: validate`) |
| Autenticação JWT *stateless* | Evitar sessão no servidor e servir web e mobile com o mesmo mecanismo; o encerramento de sessão é feito descartando o token no cliente |
| Identificadores UUID | Evitar ids sequenciais previsíveis expostos na API |
| Exclusão lógica de usuários | Preservar o histórico dos estudos; o usuário é desativado, não apagado |
| PRs e testes automatizados | Revisar mudanças e verificar regressões antes da integração |

### Estrutura de pastas

A pasta `backend/` reflete o **estado atual do código (25/10/2026)**. As demais pastas (`.github`, `web`, `mobile`, `docs`, `releases`) são propostas, ainda não definitivas.

```text
ClinicalStudyPB/
├── .github/
│   ├── pull_request_template.md
│   └── workflows/
├── backend/
│   ├── pom.xml
│   ├── mvnw                         (a gerar com `mvn -N wrapper:wrapper`)
│   ├── mvnw.cmd                     (a gerar)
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
│       └── test/                    (a criar: ainda não há classes de teste)
├── web/
├── mobile/
├── docs/
│   ├── api-guia-frontend.md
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

O pacote raiz é `br.edu.uepb.clinicalstudypb`; `src/main/java` não faz parte da declaração `package`. Manter a classe principal no pacote raiz. Adicionar pacotes dos módulos futuros quando os respectivos requisitos forem implementados.

### Casos de uso 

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

A navegação começa pelo login. Após autenticar, o sistema verifica o perfil e apresenta somente as funções permitidas. A Web atende administradores, pesquisadores e coordenadores; o aplicativo Mobile atende participantes.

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
O cadastro do estudo, a definição dos critérios e a configuração das visitas são operações separadas. Assim, o pesquisador pode configurar o estudo progressivamente.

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

### Diagrama de Sequência Pendente 1

```mermaid

```

### Diagrama de Sequência Pendente 2

```mermaid

```

### Diagrama de Sequência Pendente 3

```mermaid

```



Detalhamento adicional: [Arquitetura](docs/arquitetura.md) e [Organização e padrões](docs/organizacao-e-padroes.md).

## 3. Funcionalidades desenvolvidas

a seguir temos a **tabela de mapeamento de funcionalidades desenvolvidas**. Uma tabela que registra o escopo e o estado atual de cada RF. Deve ser realizada a atualização de cada linha para “Concluído”, “Parcial” ou “Sem implementação confirmada” com base no andamento do projeto.

| RF | Comportamento esperado | Interface | Situação documental |
|---|---|---|---|
| RF01 | Cadastrar e gerenciar usuários nos quatro perfis | Web | Parcial: API implementada (cadastro, listagem, busca, atualização e desativação, restrita ao Administrador); interface web não confirmada |
| RF02 | Autenticar e encerrar sessão | Web/Mobile | Parcial: API de login com JWT e consulta do usuário logado implementada; o encerramento de sessão é feito descartando o token no cliente (sem endpoint de logout); interfaces web e mobile não confirmadas |
| RF03 | Restringir funcionalidades conforme perfil | Web/Mobile | Parcial: autorização por perfil aplicada na API (401 sem token, 403 sem permissão); restrições nas interfaces web e mobile não confirmadas |
| RF04 | Cadastrar estudos com título, objetivo, responsável, datas e limite | Web | Parcial: API implementada (cadastro, listagem paginada, busca e atualização, com regras de datas, limite e responsável); interface web não confirmada |
| RF05 | Definir critérios de inclusão e exclusão | Web | Sem implementação confirmada |
| RF06 | Definir visitas previstas e atividades | Web | Parcial: API cria, consulta e altera visitas previstas e atividades; pesquisador escreve e pesquisador/coordenador consultam. Ordens duplicadas são rejeitadas, e as visitas previstas não são agendamentos de participantes. Integração web com a API não confirmada |
| RF07 | Gerenciar estados: planejamento, recrutamento, execução e encerrado | Web | Parcial: API e interface web permitem avançar sequencialmente de PLANEJAMENTO para RECRUTAMENTO, EXECUCAO e ENCERRADO; somente PESQUISADOR e COORDENADOR podem alterar. Testes do service cobrem as transições válidas e inválidas. |
| RF08 | Cadastrar candidatos vinculados a um estudo | Web | Parcial: API e interface web permitem cadastrar e consultar candidatos vinculados a estudos; COORDENADOR cadastra, enquanto COORDENADOR e PESQUISADOR consultam. Estudo inexistente retorna 404 e identificador duplicado no mesmo estudo retorna 409. Testes unitários e de permissões cobrem esses casos. |
| RF09 | Registrar avaliação de elegibilidade | Web | Parcial: API registra e consulta avaliações com resultado ELEGIVEL, INELEGIVEL ou PENDENTE; resposta PENDENTE é válida, enquanto critério omitido é rejeitado. Cada reavaliação cria um novo registro. Interface web não confirmada |
| RF10 | Registrar consentimento simulado | Web | Parcial: API registra e consulta decisão simulada ACEITO/RECUSADO com data/hora, coordenador registrador e observação fictícia; coordenador grava e coordenador/pesquisador consultam. Observação sem dados clínicos reais; interface web ainda registra aceite sem corpo por compatibilidade. |
| RF11 | Incluir elegíveis com consentimento, respeitando vagas | Web | Parcial: API transacional inclui apenas candidato do estudo com avaliação mais recente ELEGIVEL, consentimento ACEITO e vaga disponível; duplicidade/limite retornam 409, elegibilidade/consentimento retornam 422 com mensagens e schemas documentados no Swagger. O bloqueio pessimista do estudo serializa inclusões concorrentes. Interface web não confirmada |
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

**Evidências da API (backend):** as capturas do Swagger com sucesso e erro de RF01 a RF04 devem ficar em `docs/evidencias/release1/api/`. Pendentes de inclusão.

## 4. Stack tecnológico

<<<<<<< HEAD
Stack escolhida: **Java + React**, correspondente à Stack A do enunciado. As versões de web e mobile já foram confirmadas; **as versões do backend (Java, Spring Boot, Maven, PostgreSQL, JUnit, JaCoCo) ainda precisam ser confirmadas**.

| Área | Tecnologia | Situação / versão |
|---|---|---|
| Backend | Java, Spring Boot | Escolhidos; versões a confirmar |
| Persistência | Spring Data JPA, PostgreSQL | Planejados; versões a confirmar |
| Segurança | Spring Security e JWT | Planejados; biblioteca/estratégia JWT a confirmar |
| Web | React e TypeScript | React 19.3.1, TypeScript 5.9.3, Vite 8.3.4, Tailwind CSS 4.3.3, React Router 7.18.4 |
| Mobile | React Native e Expo | Expo ~58.0.16, React Native 0.88.0, React 19.3.0, TypeScript ~6.0.3 |
| Build backend | Maven e Maven Wrapper | Propostos; versão a confirmar no wrapper |
| Ambiente JavaScript | Node.js e npm | Node.js 24 (`web/.nvmrc`); o Vite 8 exige Node 20.19 ou superior |
| Testes backend | JUnit e Mockito | Propostos pela Stack A; configuração a confirmar |
| Testes web | Vitest e testes de componentes | Vitest 5.0.5, jsdom 30.1.3, Testing Library (react 16.3.3, jest-dom 7.0.1, user-event 14.6.8) |
=======
Stack escolhida: **Java + React**, correspondente à Stack A do enunciado. **As versões exatas ainda precisam ser confirmadas**; as do backend abaixo foram lidas do ambiente de execução e do `pom.xml`.

| Área | Tecnologia | Situação / versão |
|---|---|---|
| Backend | Java, Spring Boot, Lombok | Java 21 (Corretto 21.0.13 no ambiente de desenvolvimento), Spring Boot 3.3.5, Lombok 1.18.34 |
| Persistência | Spring Data JPA, PostgreSQL | Spring Data JPA 3.3.5 com Hibernate 6.5.3; PostgreSQL 16 (imagem `postgres:16-alpine`, 16.15 na execução); driver pgjdbc 42.7.14 |
| Migrações | Flyway | Flyway 10.10.0 (`flyway-core` e `flyway-database-postgresql`) |
| Segurança | Spring Security e JWT | Spring Security 6.3.4; JWT stateless com JJWT 0.11.5 (assinatura HMAC HS256); senhas com BCrypt |
| Web | React e TypeScript | Escolhidos; versões a confirmar |
| Mobile | React Native e Expo | Escolhidos; versões compatíveis a confirmar |
| Build backend | Maven e Maven Wrapper | Maven com Spring Boot parent 3.3.5; versão do wrapper a confirmar no repositório |
| Ambiente JavaScript | Node.js e gerenciador de pacotes | Versões e gerenciador a confirmar |
| Testes backend | JUnit e Mockito | Propostos pela Stack A; `spring-boot-starter-test` ainda não consta no `pom.xml`; configuração a confirmar |
| Testes web | Vitest e testes de componentes | Propostos; bibliotecas/versões a confirmar |
>>>>>>> origin/main
| Testes mobile | Jest e testes de componentes | Propostos; bibliotecas/versões a confirmar |
| E2E web | Playwright | Proposto; configuração a confirmar |
| E2E mobile | Ferramenta a definir | Pendente; o fluxo automatizado mobile é exigido |
| Cobertura backend | JaCoCo | Planejado na Sprint 1; versão a confirmar |
<<<<<<< HEAD
| API | OpenAPI / Swagger UI | Planejados; dependência/versão a confirmar |
| Execução local | Docker e Docker Compose | Planejados; versões a confirmar |
| CI | GitHub Actions | `.github/workflows/ci.yml`: lint, testes e build do web; job do backend ativa quando existir `pom.xml` |
=======
| API | OpenAPI / Swagger UI | springdoc-openapi 2.6.0 (Swagger UI 5.17.14) |
| Execução local | Docker e Docker Compose | Compose com a imagem `postgres:16-alpine` para o banco; versões do Docker a confirmar |
| CI | GitHub Actions | Planejada na Sprint 1 |
>>>>>>> origin/main
| Gestão / versionamento | Azure DevOps / GitHub | Ferramentas definidas pela equipe |
| Lint web | ESLint | ESLint 10.13.0 (`npm run lint`) |

Java aproveita o conhecimento da equipe em orientação a objetos; React e React Native permitem compartilhar conhecimentos de TypeScript; PostgreSQL atende à persistência relacional. Versionar os arquivos de dependências, lockfiles e wrappers para reproduzir o ambiente. **Atualizar esta tabela com as versões do backend realmente usadas**.

### Pré-requisitos do ambiente

- Git e acesso ao repositório da equipe.
- JDK compatível com o Spring Boot escolhido e `JAVA_HOME` configurado.
- Node.js 24 e npm. Em `web/`, use `nvm use` para carregar a versão definida em `web/.nvmrc`.
- Docker com Docker Compose disponível e em execução, caso o banco seja executado em container.
- Emulador ou dispositivo físico compatível com o projeto Expo.
- Acesso à rede entre o dispositivo/emulador e o backend para os testes de integração mobile.

A publicação em lojas de aplicativos não é necessária: o aplicativo deve executar em emulador ou dispositivo, conforme o enunciado.

## 5. Instalação e execução

> **Situação:** o roteiro do **backend** (seções 5.2, 5.3, 5.6 e parte da 5.7) foi validado em execução local de desenvolvimento em 25/10/2026. A validação a partir de um clone limpo ainda está pendente. Os roteiros de **web** (5.4) e **mobile** (5.5) continuam como modelo, dependentes da geração dos projetos. A documentação final da release deverá substituir os campos pendentes e comprovar a execução a partir de um clone limpo.

### 5.1 Obter o código

Copiar a URL real do repositório GitHub da equipe e substituir o marcador:

```bash
git clone <https://github.com/leonardo-istamilo/ClinicalStudyPB.git>
cd ClinicalStudyPB
```

Para reproduzir uma entrega, usar sua tag (`release1`, `release2` ou `release3`) somente após a publicação da tag correspondente.

### 5.2 Configurar ambiente e banco

O banco PostgreSQL roda em container, definido no `docker-compose.yml` da raiz (não há Dockerfile: o Compose usa a imagem oficial `postgres:16-alpine`).

1. Opcional: copiar `.env.example` para `.env` na raiz (arquivo ignorado pelo Git). Os valores padrão do Compose e da aplicação já coincidem, então o backend sobe sem esse arquivo.
2. Iniciar o banco **a partir da raiz do repositório** (onde está o `docker-compose.yml`), com o Docker em execução:

```bash
docker compose up -d
docker compose ps
```

O serviço `db` deve ficar com a situação `healthy`.

**Variáveis de ambiente:**

| Variável | Quem usa | Padrão |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Docker Compose | `clinicalstudypb`, `clinical`, `clinical` |
| `POSTGRES_PORT` | Docker Compose (porta publicada no host) | `5432` |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Backend | `jdbc:postgresql://localhost:5432/clinicalstudypb`, `clinical`, `clinical` |
| `JWT_SECRET` | Backend (segredo de assinatura do token) | valor de desenvolvimento no código; definir um próprio fora do desenvolvimento |
| `SERVER_PORT` | Backend | `8080` |
| `CORS_ORIGINS` | Backend (origens liberadas, separadas por vírgula) | `http://localhost:5173,http://localhost:3000,http://localhost:8081` |
| `SEED_ENABLED`, `SEED_PASSWORD` | Backend (dados de demonstração) | `true`, `Senha@123` |

O Spring Boot não carrega `.env` automaticamente só por sua presença no diretório. Os padrões acima dispensam o arquivo; para alterar um valor, exportar a variável no processo do backend ou configurá-la na IDE (no IntelliJ: *Run → Edit Configurations → Environment variables*).

**Conflito de porta:** se já houver um PostgreSQL instalado na máquina usando a 5432, o backend pode conectar nele e falhar a autenticação (`password authentication failed for user "clinical"`). Parar o serviço local ou publicar o container em outra porta, definindo `POSTGRES_PORT` no `.env` e `DB_URL` no backend com a mesma porta. Essa alteração vale só para a máquina de quem a fez e não deve ser versionada.

**Migrações e dados de demonstração:** as migrações do Flyway (`V1__create_users.sql` e `V2__create_studies.sql`, em `backend/src/main/resources/db/migration`) são aplicadas **automaticamente** na inicialização do backend. Na mesma inicialização, o `DataSeeder` cria um usuário fictício por perfil, caso ainda não exista (desativável com `SEED_ENABLED=false`). Não há estudos nem participantes de exemplo carregados.

Para recriar o banco do zero (apaga os dados): `docker compose down -v` seguido de `docker compose up -d`.

### 5.3 Iniciar o backend

Com o banco em execução, usar o wrapper, caso o projeto adote Maven:

```bash
cd backend
./mvnw spring-boot:run
```

No PowerShell do Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Alternativa pela IDE: executar a classe `ClinicalStudyPbApplication`. Se o wrapper ainda não estiver versionado no repositório, pode ser gerado uma vez com `mvn -N wrapper:wrapper` dentro de `backend`.

**URL/porta da API:** `http://localhost:8080` (configurável por `SERVER_PORT`). A inicialização é verificada de duas formas: a linha `Started ClinicalStudyPbApplication` no log, e a abertura do Swagger UI em `http://localhost:8080/swagger-ui.html`. No log também aparecem o Flyway validando as migrações e o `DataSeeder` criando os usuários.

### 5.4 Iniciar a aplicação web

Se a equipe adotar npm, houver `package-lock.json` e o script `dev` estiver definido, executar em outro terminal, partindo da raiz:

```bash
cd web
nvm use
npm ci
npm run dev
```

Configurar a URL da API pela variável realmente usada no cliente HTTP. **Nome da variável e URL/porta web:** pendentes. Autorizar essa origem na configuração CORS do backend.

Para a integração com a API (URL base, autenticação, perfis, formato de erros e exemplos), ver a [seção 7](#7-documentação-da-api) e o [guia de integração](docs/api-guia-frontend.md).

### 5.5 Iniciar o aplicativo mobile

Se a equipe adotar npm e disponibilizar o lockfile, executar em outro terminal, partindo da raiz:

```bash
cd mobile
npm ci
npx expo start
```

Seguir as opções exibidas pelo Expo para o emulador ou dispositivo compatível. O uso de Expo Go ou de development build depende das dependências escolhidas e deve ser documentado por Joaquim.

Configurar a URL da API com um endereço alcançável pelo dispositivo. Em celular físico, `localhost` aponta para o próprio celular; utilizar o endereço da máquina que executa a API, acessível na rede, e liberar a porta necessária. **Nome da variável mobile e endereço de teste:** pendentes.

Para a integração com a API, ver a [seção 7](#7-documentação-da-api) e o [guia de integração](docs/api-guia-frontend.md), que traz também os endereços para emulador Android e iOS.

### 5.6 Credenciais fictícias de demonstração

As contas abaixo são criadas pelo `DataSeeder` na inicialização do backend (se `SEED_ENABLED` não for `false`). São exclusivamente fictícias e destinadas a desenvolvimento e demonstração.

| Perfil | Login fictício carregado no seed | Senha de demonstração |
|---|---|---|
| Administrador | `admin@clinicalstudypb.local` | `Senha@123` |
| Pesquisador | `pesquisador@clinicalstudypb.local` | `Senha@123` |
| Coordenador | `coordenador@clinicalstudypb.local` | `Senha@123` |
| Participante | `participante@clinicalstudypb.local` | `Senha@123` |

A senha pode ser alterada com `SEED_PASSWORD` antes da primeira inicialização. Estudos e participantes de exemplo não são carregados; o primeiro estudo pode ser cadastrado pelo Swagger com o perfil Pesquisador.

### 5.7 Verificar a execução

- Fazer login com os quatro perfis e conferir suas permissões. Pela API: `POST /api/auth/login` no Swagger e, em seguida, chamar as rotas conforme a tabela de permissões da [seção 7](#7-documentação-da-api).
- Exercitar RF01–RF04 conforme os requisitos realmente entregues. No backend, os cenários esperados são: cadastro e listagem de usuários e de estudos, e-mail duplicado (409), campos inválidos (400), regras de negócio (422) e perfil sem permissão (403).
- Verificar persistência após reiniciar o backend: os usuários e estudos cadastrados permanecem, pois ficam no volume do PostgreSQL.
- Executar o mobile em dispositivo/emulador e verificar a comunicação com a API quando implementada.
- Registrar a execução a partir de clone limpo no README da release, incluindo problemas conhecidos.

## 6. Testes e cobertura

### Estratégia e situação

| Nível | O que verificar | Situação comprovada |
|---|---|---|
| Unitários backend | Regras de elegibilidade, cadastro de candidatos, estados e demais regras relevantes | `CandidateServiceTest` cobre cadastro válido, estudo inexistente e duplicidade; `StudyStatusServiceTest` cobre 3 transições válidas, 13 inválidas e estudo inexistente. `IncludedParticipantTest` cobre timestamp inicial. `mvn -f backend\pom.xml verify` passou com 183 testes e o gate JaCoCo. |
| Integração backend | Principais endpoints, serviços, repositórios e banco | Sem resultados fornecidos |
| Componentes web | Formulários, ações, mensagens e validações | 21 testes passando com Vitest (login, usuários, badges de status), `npm test` em `web/` |
| Componentes mobile | Login, estudos, visitas e confirmações | Sem resultados fornecidos |
| E2E web | Pelo menos um fluxo completo automatizado | Sem resultados fornecidos |
| E2E mobile | Pelo menos um fluxo completo automatizado no aplicativo | Sem resultados fornecidos |
| CI | Execução de testes a cada PR ou integração à `main` | Workflow criado; execução no GitHub a comprovar no primeiro PR |

### Comandos de teste

Backend Maven. Para executar somente os testes de transição de estados:

```powershell
mvn -f backend\pom.xml "-Dtest=StudyStatusServiceTest" test
```

Para executar os testes de cadastro de candidatos e permissões da API:

```powershell
mvn -f backend\pom.xml "-Dtest=CandidateServiceTest,CandidateApiTest" test
```

Para executar toda a suíte e verificar a cobertura:

```powershell
mvn -f backend\pom.xml verify
```

O JaCoCo está configurado no `backend/pom.xml` com gate mínimo de 80% de cobertura de linhas. Na última validação desta branch, `verify` passou com 183 testes e o gate de cobertura atendido.

**Web** (`web/`, Node 24):

```bash
npm ci
npm run lint   # ESLint
npm test       # Vitest (21 testes)
npm run build  # tsc + vite build
```

Comandos de componentes mobile, cobertura e E2E ainda pendentes de confirmação.

### Cobertura mínima

O enunciado exige comprovar **pelo menos 80% das linhas do código de negócio do backend**, excluindo código gerado e configurações. O JaCoCo está configurado para aplicar um gate mínimo de 80% das linhas ao bundle durante `mvn verify`; a última execução nesta branch passou pelo gate.

O relatório HTML é gerado em `backend/target/site/jacoco/`; os relatórios individuais dos testes ficam em `backend/target/surefire-reports/`. A métrica do pacote `study` deve ser consultada no relatório JaCoCo, sem inferi-la apenas pelo resultado do gate global.

| Indicador da versão entregue | Resultado |
|---|---|
| Tag / commit avaliado | `fa2ebe2` (branch da Task 3635) |
| Data e ambiente da execução | 2026-11-08; Windows |
| Testes executados / aprovados / falhos / ignorados | `mvn -f backend\pom.xml verify`: 183 / 183 / 0 / 0 |
| Linhas de negócio cobertas / total | Não registrado nesta atualização |
| Percentual de cobertura | Não registrado nesta atualização |
| Atendimento à meta de 80% | Gate JaCoCo mínimo de 80% aprovado |
| Relatório de testes e relatório JaCoCo | Gerados em `backend/target/surefire-reports/` e `backend/target/site/jacoco/` |
| Execução da CI correspondente | Pendente |

O relatório da release deverá incluir comandos, resultados, falhas, escopo da cobertura e links para evidências. Caminhos comuns como `backend/target/site/jacoco/index.html` e `backend/target/surefire-reports/` só devem ser usados depois de confirmar a configuração. Relatórios gerados podem ser publicados como artefatos da CI; vincular a execução correspondente à tag entregue.

### Validação da migration RF11

Na validação local de 2026-11-08, o PostgreSQL estava saudável e `mvn spring-boot:run`
iniciou a aplicação com `ddl-auto=validate`. O Flyway validou as 10 migrations e aplicou
as pendentes V9 e V10; o log confirmou `Started ClinicalStudyPbApplication`. A consulta
à constraint única de `included_participants` retornou
`uq_included_participants_study_candidate`.

## 7. Documentação da API

A API HTTP REST compartilhada por web e mobile é documentada em **OpenAPI** e disponibilizada em **Swagger UI**, conforme o enunciado. O guia completo para quem consome a API (contratos, exemplos, erros, dicas de web e mobile) está em [docs/api-guia-frontend.md](docs/api-guia-frontend.md).

| Informação | Valor |
|---|---|
| URL base da API | `http://localhost:8080` (desenvolvimento; porta configurável por `SERVER_PORT`) |
| URL do Swagger UI | `http://localhost:8080/swagger-ui.html` |
| URL/arquivo da especificação OpenAPI | `http://localhost:8080/v3/api-docs` (JSON, gerada pela aplicação) |
| Estratégia de autenticação | JWT *stateless* no cabeçalho `Authorization: Bearer <token>`; login em `POST /api/auth/login` |
| Guia de integração | [docs/api-guia-frontend.md](docs/api-guia-frontend.md) |

### Como autenticar no Swagger

1. Abrir `POST /api/auth/login`, clicar em *Try it out* e enviar, por exemplo, `{"email":"admin@clinicalstudypb.local","password":"Senha@123"}`.
2. Copiar o campo `token` da resposta.
3. Clicar em **Authorize**, colar apenas o token (sem a palavra `Bearer`) e confirmar.

A resposta do login traz também `type`, `expiresAt` (data e hora de expiração do token) e os dados do usuário logado. Não há endpoint de logout nem refresh token: o encerramento de sessão consiste em descartar o token no cliente.

### Endpoints da Sprint 1 e permissões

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

O perfil Participante ainda não possui endpoints próprios.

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
