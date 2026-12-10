# ClinicalStudyPB — Organização e padrões de desenvolvimento

Proposta inicial para a Sprint 1, preparada em 17/10/2026. Este documento registra decisões recomendadas; sua existência não significa que as configurações, classes ou funcionalidades já foram implementadas. Validar com a equipe e registrar mudanças neste mesmo documento.


## 1. Decisão de arquitetura

O projeto será centralizado nesse **monorepo com as três aplicações**: backend Spring Boot, web React com TypeScript e mobile React Native com Expo. O backend será uma única aplicação, organizada por funcionalidade, com separação entre atendimento HTTP, regras de negócio e persistência.

O monorepo é a organização do repositório; o monólito é a organização de execução do backend. Estarem no mesmo repositório não significa que backend, web e mobile sejam um único processo.

| Decisão | Motivo | Consequência prática |
|---|---|---|
| Um repositório compartilhado | Equipe de seis pessoas e entrega integrada | Código, documentação e revisões ficam no mesmo lugar |
| Um backend Spring Boot | Reduzir configuração e complexidade operacional nesta etapa | Uma aplicação centraliza regras, autenticação e acesso ao banco |
| Pacotes por funcionalidade | Manter próximos os arquivos alterados pelo mesmo requisito | `user`, `auth` e `study` agrupam seus próprios arquivos |
| Camadas dentro da funcionalidade | Evitar mistura entre HTTP, regras e banco | Controller chama Service; Service usa Repository |
| DTOs de entrada e saída | Controlar os dados da API | Entidades não são devolvidas diretamente pelas rotas |
| PostgreSQL acessado pelo backend | Centralizar validação e autorização | Web e mobile consomem HTTP/JSON; não recebem credenciais do banco |
| Migrações versionadas | Reproduzir a evolução do banco | Alterações do esquema acompanham o código |

Essa organização é proporcional à Sprint 1. Não são necessários microsserviços, módulos Maven separados ou interfaces para todas as classes. Criar uma interface quando houver uma necessidade concreta, como diferentes implementações; não criar `UserService` e `UserServiceImpl` apenas por hábito.

## 2. Diagrama da arquitetura

```mermaid 
flowchart TB
    subgraph Clientes["Aplicações cliente"]
        WEB["Aplicação Web<br/>React + TypeScript"]
        MOBILE["Aplicativo Mobile<br/>React Native + Expo"]
    end

    subgraph Backend["Backend — Java + Spring Boot"]
        SECURITY["Segurança das requisições<br/>Spring Security + JWT"]

        subgraph Funcionalidades["Pacotes por funcionalidade"]
            AUTH["auth<br/>AuthController → AuthService"]
            USER["user<br/>UserController → UserService"]
            STUDY["study<br/>StudyController → StudyService"]
        end

        subgraph Persistencia["Acesso aos dados — Spring Data JPA"]
            USER_REPO["UserRepository"]
            STUDY_REPO["StudyRepository"]
        end
    end

    DB[("PostgreSQL<br/>Usuários, perfis e estudos")]

    WEB -->|"HTTPS / JSON"| SECURITY
    MOBILE -->|"HTTPS / JSON"| SECURITY

    SECURITY -->|"Login público"| AUTH
    SECURITY -->|"Acesso autorizado"| USER
    SECURITY -->|"Acesso autorizado"| STUDY

    AUTH -->|"Consultar credenciais"| USER_REPO
    USER -->|"Consultar e persistir usuários"| USER_REPO
    STUDY -->|"Consultar e persistir estudos"| STUDY_REPO

    USER_REPO --> DB
    STUDY_REPO --> DB
```
### Por essa organização:
| Parte | Responsabilidade e motivo |
|---|---|
| **Web e Mobile** | Apresentam as telas e consomem a mesma API, permitindo compartilhar regras de negócio. |
| **Spring Security** | Intercepta as requisições, valida a autenticação e aplica as regras de acesso. O endpoint de login permite acesso sem token. |
| **Controllers** | Recebem as requisições HTTP e retornam respostas usando DTOs. |
| **Services** | Executam as regras de negócio e coordenam as operações. |
| **Repositories** | Concentram o acesso aos dados por meio do Spring Data JPA. |
| **PostgreSQL** | Armazena os dados e é acessado somente pelo backend. |


## 3. Organização do repositório GitHub

```text
ClinicalStudyPB/
├── .github/
│   ├── workflows/                 # Antonio: CI, quando configurada
│   └── pull_request_template.md
├── backend/                       # Projeto Spring Boot, incluindo pom.xml
├── web/                           # Projeto React + TypeScript
├── mobile/                        # Projeto React Native + Expo
├── docs/
│   ├── organizacao-e-padroes.md    # Este documento
│   ├── arquitetura.md             # Diagramas e visão arquitetural
│   └── contratos-api.md           # Acordos iniciais; depois alinhar ao OpenAPI
├── releases/
│   └── release1/
│       └── README.md              # Escopo entregue, execução e evidências
├── .env.example                   # Nomes de variáveis e valores ilustrativos
├── .gitignore
├── docker-compose.yml             # Ambiente local; começar pelo PostgreSQL
├── CONTRIBUTING.md                # Guia curto com link para este documento
└── README.md                      # Apresentação e ponto de entrada
```

Cada aplicação mantém seu próprio arquivo de dependências. No backend, versionar o Maven Wrapper gerado com o projeto. Em web e mobile, escolher um gerenciador de pacotes e versionar seu lockfile. Não misturar lockfiles de gerenciadores diferentes na mesma aplicação. Registrar as versões realmente escolhidas com os responsáveis; este documento não fixa versões ainda não confirmadas.

Observação: O Git não registra diretórios vazios. Usar `.gitkeep` somente quando for necessário publicar uma pasta ainda sem conteúdo. Ele é uma convenção, não um recurso especial do Git; remover quando a pasta receber arquivos.

### Responsabilidade pelas ferramentas

- **GitHub:** código, branches, Pull Requests, revisão e CI.
- **Azure DevOps:** PBIs, Tasks, responsáveis, esforço restante e acompanhamento da sprint.
- **Ligação entre GitHub e Azure:** informar no Pull Request o ID e o link completo da task do Azure.

Evitar manter dois quadros independentes com os mesmos estados. Após integração e validação, atualizar a task correspondente no Azure.

### Histórico de testes por sprint

Quem executar uma rodada de QA deve registrar os resultados e as evidências no [histórico de testes](qa/README.md), mantendo as reprovações e suas revalidações. O QA confere o histórico no fechamento de cada sprint e acrescenta a coluna da próxima sprint sem copiar aprovações anteriores. Células sem evidência de execução permanecem vazias. O checklist de PR inclui essa atualização; consulte o README de QA para o procedimento e o modelo.

## 4. Caminhos e declarações de pacote Java

O diretório de fontes é `backend/src/main/java`. O pacote começa **depois** desse diretório.

| Arquivo | Declaração correta |
|---|---|
| `backend/src/main/java/br/edu/uepb/clinicalstudypb/user/User.java` | `package br.edu.uepb.clinicalstudypb.user;` |
| `backend/src/main/java/br/edu/uepb/clinicalstudypb/user/dto/UserResponse.java` | `package br.edu.uepb.clinicalstudypb.user.dto;` |
| `backend/src/main/java/br/edu/uepb/clinicalstudypb/auth/AuthService.java` | `package br.edu.uepb.clinicalstudypb.auth;` |


Colocar `ClinicalStudyPbApplication.java`, com a inicialização do Spring Boot, no pacote raiz `br.edu.uepb.clinicalstudypb`. Isso permite que os pacotes abaixo dele sejam encontrados pela configuração padrão de varredura do Spring Boot. Alissom deve gerar/importar o projeto Maven para que a IDE reconheça `src/main/java` como fonte; não alterar o pacote para compensar uma pasta aberta incorretamente na IDE.

## 5. Estrutura proposta para o backend

A árvore abaixo é o **destino planejado**, não é necessario criar todas as classes vazias agora. Implementem cada arquivo junto da sua task. 

```text
backend/
├── pom.xml
├── mvnw
├── mvnw.cmd
├── .mvn/wrapper/
└── src/
    ├── main/
    │   ├── java/br/edu/uepb/clinicalstudypb/
    │   │   ├── ClinicalStudyPbApplication.java
    │   │   ├── user/
    │   │   │   ├── User.java
    │   │   │   ├── Role.java
    │   │   │   ├── UserController.java
    │   │   │   ├── UserService.java
    │   │   │   ├── UserRepository.java
    │   │   │   └── dto/
    │   │   │       ├── CreateUserRequest.java
    │   │   │       ├── UpdateUserRequest.java
    │   │   │       └── UserResponse.java
    │   │   ├── study/
    │   │   │   ├── Study.java
    │   │   │   ├── StudyController.java
    │   │   │   ├── StudyService.java
    │   │   │   ├── StudyRepository.java
    │   │   │   └── dto/
    │   │   │       ├── CreateStudyRequest.java
    │   │   │       ├── UpdateStudyRequest.java
    │   │   │       └── StudyResponse.java
    │   │   ├── auth/
    │   │   │   ├── AuthController.java
    │   │   │   ├── AuthService.java
    │   │   │   └── dto/
    │   │   │       ├── LoginRequest.java
    │   │   │       └── LoginResponse.java
    │   │   ├── security/
    │   │   │   ├── SecurityConfig.java
    │   │   │   └── CustomUserDetailsService.java
    │   │   ├── config/
    │   │   │   ├── CorsConfig.java
    │   │   │   └── OpenApiConfig.java
    │   │   └── exception/
    │   │       ├── GlobalExceptionHandler.java
    │   │       ├── ResourceNotFoundException.java
    │   │       └── ConflictException.java
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/         # Se adotado Flyway
    └── test/
        ├── java/br/edu/uepb/clinicalstudypb/
        │   ├── user/
        │   ├── study/
        │   ├── auth/
        │   └── security/
        └── resources/
```

Escolher `application.yml` ou `application.properties` como arquivo principal por convenção da equipe; não é necessário manter os dois. Usar Flyway é uma proposta para cumprir as tasks de migration, a confirmar com Alissom. Não usar atualização automática do esquema como substituta das migrações compartilhadas.


---

## 6. Atualização da Release 2

A organização em monorepo e backend por funcionalidade foi mantida. Além de auth, user e study, existem candidate, criteria, participant, report e visit, com configuração, segurança e tratamento de exceções. Flyway está em uso até V22. A CI está em `.github/workflows/ci.yml`; o QA R21 registra cinco jobs na base do PR #93. A árvore anterior é histórica, não uma lista de arquivos obrigatórios.

Consultar [diagramas atualizados](../releases/release2/diagramas/README.md), [Release 2](../releases/release2/README.md) e [QA R21](qa/r2-final/README.md). Os contratos atuais estão no Swagger e no [backend](../backend/README.md).