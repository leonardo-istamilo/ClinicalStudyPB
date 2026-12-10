# Diagramas — Release 2

[Arquitetura](#arquitetura) · [Casos de uso](#casos-de-uso) · [Modelo de domínio](#modelo-de-domínio) · [Sequências](#sequências)

## Arquitetura

```mermaid
flowchart LR
    web["Web: React, TypeScript, Vite"] -->|"REST JSON e Bearer JWT"| security
    mobile["Mobile: React Native, Expo Router"] -->|"REST JSON e Bearer JWT"| security
    subgraph backend["Backend Spring Boot"]
        security["Spring Security e filtro JWT"] --> access["Perfil, vínculo do estudo e identidade"]
        access --> controllers["Controllers e DTOs"]
        controllers --> services["Serviços de domínio e transações"]
        services --> repos["Spring Data JPA e JDBC"]
    end
    repos --> db[("PostgreSQL")]
    flyway["Flyway: V1 a V22"] --> db
```

No desenvolvimento e nos testes integrados as instâncias e portas são distintas. O Playwright usa Chromium, build web, API e banco de QA. O workflow também executa os jobs isolados de backend, web, PostgreSQL e mobile. [Workflow](../../../.github/workflows/ci.yml) · [Ambiente R21](../../../docs/qa/r2-final/README.md#ambiente-e-isolamento)

## Casos de uso

Visão funcional em Mermaid flowchart, uma representação simplificada dos casos de uso. P e C precisam de acesso ao estudo. O responsável ou administrador concede o vínculo, que mantém as permissões do papel. Para o participante, a API restringe o portal às próprias inclusões.

```mermaid
flowchart LR
    a["Administrador web"]
    p["Pesquisador web"]
    c["Coordenador web"]
    m["Participante mobile"]

    a --> session(["RF02 e RF03: entrar, sair e acessar pelo perfil"])
    p --> session
    c --> session
    m --> session
    a --> users(["RF01: gerenciar usuários"])
    a --> study(["RF04: cadastrar e editar estudo"])
    p --> study
    a --> team(["Gerenciar equipe do estudo"])
    p -->|"Como responsável"| team
    p --> protocol(["RF05 e RF06: definir critérios, visitas e atividades"])
    c --> readProtocol(["RF05 e RF06: consultar protocolo"])
    p --> status(["RF07: avançar estado"])
    c --> status
    c --> recruit(["RF08 a RF11: cadastrar, avaliar, consentir e incluir"])
    p --> readRecruit(["RF08 a RF11: consultar recrutamento"])
    c --> agenda(["RF12 e RF13: agendar e registrar situação"])
    p --> readAgenda(["RF12, RF13 e RF19: consultar agenda e decisões"])
    p --> evaluate(["RF14: registrar resultado fictício"])
    c --> readResult(["RF14: consultar resultados"])
    p --> history(["RF15: consultar histórico"])
    c --> history
    c --> direct(["RF16: efetivar retirada direta"])
    c --> link(["RF17: vincular conta via API"])
    m --> portal(["RF17 e RF18: consultar os próprios estudos e visitas"])
    m --> attendance(["RF19: confirmar ou pedir nova data"])
    c --> reschedule(["RF19: decidir reagendamento na agenda"])
    m --> request(["RF20: solicitar retirada e acompanhar decisão"])
    c --> withdrawal(["RF20: decidir pedido na tela de participantes"])
    a --> monitor(["RF21 e RF22: consultar painel e relatório"])
    p --> monitor
    c --> monitor
```

O administrador também pode consultar e decidir pedidos de RF19/RF20 pela API. As telas de agenda e participantes seguem o acesso web para coordenador e pesquisador. [Matriz de rotas](../../../web/README.md#rotas-e-acesso) · [Perfis da API](../../../backend/README.md#referência-da-api)

## Modelo de domínio

Cardinalidades de persistência no recorte de recrutamento e acompanhamento. `StudyTeam` representa a tabela de associação mantida por JDBC. Restrições compostas preservam o estudo/protocolo de origem. [Migrations](../../../backend/src/main/resources/db/migration/) · [Domínios Java](../../../backend/src/main/java/br/edu/uepb/clinicalstudypb/)

### Estudos, equipe e recrutamento

```mermaid
classDiagram
    class User {
        UUID id
        String email
        Role role
        boolean active
    }
    class Study {
        UUID id
        String title
        StudyStatus status
        int participantLimit
        LocalDate startDate
        LocalDate endDate
    }
    class StudyTeam {
        UUID studyId
        UUID userId
        Instant grantedAt
    }
    class StudyCriterion {
        UUID id
        CriterionType type
        String description
        int displayOrder
    }
    class Candidate {
        UUID id
        String code
        CandidateStatus status
    }
    class CandidateEvaluation {
        UUID id
        EligibilityResult result
        Instant evaluatedAt
    }
    class CandidateCriterionResponse {
        UUID id
        CriterionAnswer answer
    }
    class CandidateConsent {
        UUID id
        ConsentDecision decision
        Instant acceptedAt
    }
    class IncludedParticipant {
        UUID id
        Instant includedAt
        Instant withdrawnAt
        String withdrawalReason
    }
    Study "0..*" --> "1" User : responsável
    Study "1" -- "0..*" StudyTeam : equipe
    StudyTeam "0..*" --> "1" User : profissional
    StudyTeam "0..*" --> "1" User : concedente
    Study "1" -- "0..*" StudyCriterion
    Study "1" -- "0..*" Candidate
    Candidate "1" -- "0..*" CandidateEvaluation
    CandidateEvaluation "1" -- "0..*" CandidateCriterionResponse
    CandidateCriterionResponse "0..*" --> "1" StudyCriterion
    Candidate "1" -- "0..1" CandidateConsent
    CandidateConsent "0..*" --> "0..1" User : registro
    Study "1" -- "0..*" IncludedParticipant
    Candidate "1" -- "0..1" IncludedParticipant : no mesmo estudo
    IncludedParticipant "0..*" --> "0..1" User : conta participante
    IncludedParticipant "0..*" --> "0..1" User : autor da retirada
```

A resposta por critério é única em cada avaliação. A API exige todos os critérios ao registrar a avaliação. A inclusão é única por estudo/candidato e a conta pode ter uma inclusão vinculada por estudo. O total histórico de inclusões ocupa vagas.

### Protocolo, agenda e acompanhamento

```mermaid
classDiagram
    class PlannedVisit {
        UUID id
        String name
        int visitOrder
        int relativeDay
    }
    class VisitActivity {
        UUID id
        String name
        int activityOrder
    }
    class ScheduledVisit {
        UUID id
        Instant scheduledAt
        ScheduledVisitStatus status
    }
    class VisitStatusHistory {
        UUID id
        ScheduledVisitStatus previousStatus
        ScheduledVisitStatus newStatus
        Instant changedAt
    }
    class VisitEvaluationResult {
        UUID id
        String resultValue
        Instant recordedAt
    }
    class VisitConfirmation {
        UUID id
        Instant confirmedAt
    }
    class VisitRescheduleRequest {
        UUID id
        Instant proposedAt
        RescheduleRequestStatus status
    }
    class ParticipantWithdrawalRequest {
        UUID id
        WithdrawalRequestStatus status
        String reason
        Instant requestedAt
        Instant processedAt
    }
    Study "1" -- "0..*" PlannedVisit
    Study "1" -- "0..*" ScheduledVisit
    Study "1" -- "0..*" VisitActivity
    PlannedVisit "1" -- "0..*" VisitActivity
    PlannedVisit "1" -- "0..*" ScheduledVisit
    IncludedParticipant "1" -- "0..*" ScheduledVisit
    ScheduledVisit "1" -- "0..*" VisitStatusHistory
    VisitStatusHistory "0..*" --> "1" User : alterado por
    ScheduledVisit "1" -- "0..*" VisitEvaluationResult
    VisitActivity "1" -- "0..*" VisitEvaluationResult
    PlannedVisit "1" -- "0..*" VisitEvaluationResult
    ScheduledVisit "1" -- "0..1" VisitConfirmation
    VisitConfirmation "0..*" --> "1" User : confirmado por
    ScheduledVisit "1" -- "0..*" VisitRescheduleRequest
    VisitRescheduleRequest "0..*" --> "1" User : solicitado por
    VisitRescheduleRequest "0..*" --> "0..1" User : processado por
    IncludedParticipant "1" -- "0..*" ParticipantWithdrawalRequest
    ParticipantWithdrawalRequest "0..*" --> "1" User : solicitado por
    ParticipantWithdrawalRequest "0..*" --> "0..1" User : processado por
```

A combinação inclusão/visita prevista admite um agendamento. A combinação agendamento/atividade admite um resultado. Reagendamento e retirada preservam histórico de solicitações e cada um aceita somente um pedido pendente para sua entidade de origem (V21/V22). O histórico RF15 reúne visitas e resultados persistidos.

## Sequências

### Login e autorização

```mermaid
sequenceDiagram
    actor U as Usuário
    participant C as Web ou app
    participant A as API
    participant D as PostgreSQL
    U->>C: Informar e-mail e senha
    C->>A: POST /api/auth/login
    A->>D: Consultar conta ativa
    alt Credenciais válidas
        A-->>C: 200 com Bearer JWT e expiração
        C->>A: GET /api/auth/me com JWT
        A-->>C: Identidade e perfil
        C->>A: Requisitar operação protegida
        A->>D: Verificar conta e vínculo quando aplicável
        alt Perfil e escopo autorizados
            A-->>C: Resposta da operação
        else Sem permissão
            A-->>C: 403
        end
    else Credenciais inválidas
        A-->>C: 401
    end
```

### Recrutamento, inclusão e vínculo

```mermaid
sequenceDiagram
    actor P as Pesquisador responsável na web
    actor C as Coordenador na web
    participant A as API
    participant D as PostgreSQL
    P->>A: Criar estudo, definir protocolo e conceder equipe
    A->>D: Persistir estudo, critérios e vínculo
    C->>A: Cadastrar candidato, avaliar e registrar consentimento
    A->>D: Persistir registros e resultado de elegibilidade
    C->>A: POST de inclusão
    A->>D: Bloquear estudo e conferir avaliação, consentimento e vagas
    alt Condições atendidas
        A->>D: Inserir inclusão
        A-->>C: 201 e ID da inclusão
        C->>A: PUT de vínculo com o UUID da conta participante
        A->>D: Validar conta ativa e registrar vínculo
    else Falta elegibilidade/consentimento ou há conflito
        A-->>C: 422 para regra ou 409 para duplicidade/lotação
    end
```

### Agendamento, resultado e histórico

```mermaid
sequenceDiagram
    actor C as Coordenador na web
    actor P as Pesquisador na web
    participant A as API
    participant D as PostgreSQL
    C->>A: POST scheduled-visits
    A->>D: Validar inclusão, protocolo e duplicidade
    alt Agendamento válido
        A->>D: Inserir visita AGENDADA
        A-->>C: 201
        C->>A: PATCH status para REALIZADA
        A->>D: Salvar estado final e histórico
        P->>A: POST results para atividade do protocolo
        A->>D: Validar e guardar resultado fictício
        P->>A: GET history da inclusão
        A-->>P: Visitas e resultados para a timeline
    else Agendamento duplicado
        A-->>C: 409
    end
```

### Confirmação e reagendamento — RF19

```mermaid
sequenceDiagram
    actor P as Participante no app
    participant A as API
    participant D as PostgreSQL
    actor C as Coordenador na agenda web
    P->>A: Confirmar presença ou solicitar nova data
    A->>D: Verificar titularidade, estado e horário
    alt Visita futura e ação válida
        A->>D: Persistir confirmação ou pedido pendente
        A-->>P: 201
        opt Pedido de reagendamento
            C->>A: Consultar e processar pedido
            alt Aprovar
                A->>D: Aplicar data futura e remover confirmação anterior se existir
            else Rejeitar
                A->>D: Registrar decisão e manter data
            end
            P->>A: Consultar visitas e pedidos
            A-->>P: Estado e agenda atualizados
        end
    else Regra violada ou duplicidade
        A-->>P: 422 ou 409
    end
```

### Retirada direta e voluntária — RF16/RF20

```mermaid
sequenceDiagram
    actor P as Participante no app
    participant A as API
    participant D as PostgreSQL
    actor C as Coordenador na web
    opt Solicitação voluntária
        P->>A: POST withdrawal-requests
        A->>D: Bloquear inclusão e checar pedido pendente
        alt Sem pedido pendente e inclusão ativa
            A->>D: Registrar pedido
            A-->>P: 201 com PENDENTE
        else Pedido já pendente ou participante retirado
            A-->>P: 409
        end
    end
    alt Coordenador retira diretamente ou aprova pedido
        C->>A: Retirar ou aprovar
        A->>D: Efetivar retirada e pedido pendente em transação
        A->>D: Cancelar visitas agendadas e registrar transições
    else Coordenador rejeita pedido
        C->>A: Processar com rejeição
        A->>D: Registrar REJEITADA e manter participação ativa
    end
    P->>A: Consultar estudo e estado do pedido
    A-->>P: Histórico e possibilidade de reenvio se rejeitada e participação ativa
```

### Indicadores e relatório — RF21/RF22

```mermaid
sequenceDiagram
    actor E as Administrador ou profissional na web
    participant W as Web
    participant A as API
    participant D as PostgreSQL
    E->>W: Abrir Painel ou Relatórios
    loop Páginas de estudos autorizados
        W->>A: GET /api/studies
        A-->>W: Página de estudos
    end
    E->>W: Selecionar estudo
    W->>A: GET indicators ou reports/recruitment-follow-up
    alt Autorizado
        A->>D: Contar candidatos, inclusões e visitas
        D-->>A: Agregados do estudo
        A-->>W: Resposta com dados ou contagens zeradas
        W-->>E: Painel atualizado ou relatório imprimível
    else Sem acesso ao estudo
        A-->>W: 403
    end
```
