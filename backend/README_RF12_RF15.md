# Implementação RF12–RF15

## Endpoints

Todos os endpoints exigem JWT.

| Método | Endpoint | Perfil |
|---|---|---|
| POST | `/api/studies/{studyId}/scheduled-visits` | PESQUISADOR |
| GET | `/api/studies/{studyId}/scheduled-visits` | PESQUISADOR, COORDENADOR |
| PUT | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}` | PESQUISADOR |
| PATCH | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/status` | PESQUISADOR, COORDENADOR |
| GET | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/status-history` | PESQUISADOR, COORDENADOR |
| POST | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/results` | PESQUISADOR |
| GET | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/results` | PESQUISADOR, COORDENADOR |
| GET | `/api/studies/{studyId}/included-participants/{participantId}/history` | PESQUISADOR, COORDENADOR |

## Regras

- Um agendamento relaciona um participante já incluído e uma visita prevista do mesmo estudo.
- A data informada é `Instant` (ISO-8601, UTC) e deve respeitar a janela configurada na visita prevista, calculada a partir da data de início do estudo. Também deve estar dentro do período do estudo.
- Só é possível alterar um agendamento que ainda esteja `AGENDADA`.
- As transições válidas são `AGENDADA -> REALIZADA`, `AGENDADA -> AUSENTE` e `AGENDADA -> CANCELADA`. Os estados finais não podem ser alterados novamente.
- Cada transição grava usuário, estado anterior, novo estado e data/hora em `visit_status_history`.
- Resultados fictícios só podem ser registrados para visitas `REALIZADA`, e a atividade precisa pertencer à visita prevista vinculada ao agendamento. Há um resultado por atividade em cada agendamento.
- O histórico do participante é consultado pelo ID de `included_participants`, fica restrito ao estudo informado e retorna visitas por data/hora crescente e resultados por data de registro decrescente.

## Swagger

Com a aplicação em execução, consulte `/swagger-ui/index.html`.
