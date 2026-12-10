# Diagramas — Release 2

Modelos editáveis em Mermaid, recortes do código e dos fluxos registrados; não são uma especificação exaustiva. Conferir notação exigida pela professora.

## Arquitetura

```mermaid
flowchart TB
 W[Web React / TypeScript] -->|REST JSON / JWT| S[Spring Security]
 M[Mobile React Native / Expo] -->|REST JSON / JWT| S
 S --> C[Controllers]
 C --> B[Services: study, candidate, visit, participant, report]
 B --> R[Repositories / JPA]
 R --> D[(PostgreSQL)]
 F[Flyway V1 a V22] --> D
```

## Casos de uso — visão funcional

```mermaid
flowchart LR
 A[Administrador] --> U([Gerenciar usuários])
 P[Pesquisador / Coordenador vinculado] --> E([Consultar estudos e acompanhar participantes])
 P --> V([Gerenciar visitas conforme permissão])
 P --> I([Consultar indicadores e relatório])
 C[Coordenador autorizado] --> T([Processar retirada])
 M[Participante] --> Q([Consultar próprios estudos e visitas])
 M --> R([Confirmar ou solicitar reagendamento])
 M --> X([Solicitar retirada])
```

A visão agrupa atores para leitura; as permissões específicas devem ser conferidas no backend. Mermaid flowchart representa casos de uso de forma simplificada, não UML formal.

## Classes / modelo de domínio — recorte

```mermaid
classDiagram
 class Study { UUID id }
 class User { UUID id }
 class Candidate { UUID id }
 class IncludedParticipant { UUID id }
 class PlannedVisit { UUID id }
 class ScheduledVisit { UUID id }
 class VisitEvaluationResult { UUID id }
 class ParticipantWithdrawalRequest { UUID id }
 Study --> User : responsible
 Candidate --> Study
 IncludedParticipant --> Study
 IncludedParticipant --> Candidate
 IncludedParticipant --> User : vínculo opcional
 PlannedVisit --> Study
 ScheduledVisit --> Study
 ScheduledVisit --> IncludedParticipant
 ScheduledVisit --> PlannedVisit
 VisitEvaluationResult --> ScheduledVisit
 ParticipantWithdrawalRequest --> IncludedParticipant
 ParticipantWithdrawalRequest --> User : requestedBy
```

## Sequência — RF19 confirmação/reagendamento

```mermaid
sequenceDiagram
 actor P as Participante
 participant M as Mobile
 participant A as API
 participant D as PostgreSQL
 actor E as Equipe autorizada / Web
 P->>M: Confirmar ou solicitar reagendamento
 M->>A: Enviar ação autenticada
 A->>D: Validar vínculo e persistir ação
 A-->>M: Resultado
 opt Reagendamento
 E->>A: Consultar e decidir solicitação
 A->>D: Registrar decisão e atualizar agenda se aprovada
 M->>A: Consultar visitas
 A-->>M: Situação atualizada
 end
```

## Sequência — RF20 retirada

```mermaid
sequenceDiagram
 actor P as Participante / Mobile
 participant A as API
 participant D as PostgreSQL
 actor C as Coordenador / Web
 P->>A: Solicitar retirada
 A->>D: Validar vínculo e pedido pendente
 A-->>P: Situação do pedido
 C->>A: Processar solicitação
 alt Aprovação
 A->>D: Efetivar retirada e cancelar visitas pendentes
 else Rejeição
 A->>D: Preservar participação e histórico
 end
 P->>A: Consultar situação
 A-->>P: Decisão registrada
```

## Sequência — RF21/RF22

```mermaid
sequenceDiagram
 actor E as Equipe / Web
 participant A as API
 participant D as PostgreSQL
 E->>A: Consultar indicadores ou relatório por estudo
 A->>A: Validar autorização e vínculo
 alt Autorizado
 A->>D: Consultar dados do estudo
 D-->>A: Dados persistidos
 A-->>E: Indicadores ou relatório
 else Não autorizado
 A-->>E: Acesso negado
 end
```

Fontes: [backend](../../../backend/README.md), [QA R21](../../../docs/qa/r2-final/README.md), [organização](../../../docs/organizacao-e-padroes.md).
