# Implementação RF12–RF15 — registro da Sprint 3

Este registro preserva os contratos de agenda, situação, resultados e histórico e a correção de autorização da Sprint 3. Consulte o [catálogo vigente da Release 2](README.md#referência-da-api) para confirmações, reagendamentos, retirada e demais fluxos. Os endpoints abaixo exigem JWT.

## Escopo de acesso por estudo — correção QA 3871

Além do perfil da tabela abaixo, pesquisadores e coordenadores precisam ser responsáveis pelo estudo ou constar em sua equipe. A autorização vale para todas as rotas `/api/studies/{studyId}/...`, incluindo resultados, histórico, candidatos e agendamentos. `GET /api/studies` lista somente os estudos acessíveis ao profissional; o administrador mantém a consulta administrativa, sem receber permissão para endpoints clínicos.

A migration `V19__study_team_access.sql` cria vínculos explícitos, com usuário que concedeu o acesso e data. **Não há concessão global ou retroativa a coordenadores existentes.** Após aplicar a migration, o pesquisador responsável ou administrador deve vincular os profissionais pela tela **Equipe**, disponível nas ações do estudo, ou pela API:

| Método | Endpoint | Autorização |
|---|---|---|
| GET | `/api/studies/{studyId}/team` | Responsável ou ADMIN |
| PUT | `/api/studies/{studyId}/team` | Responsável ou ADMIN; corpo `{"email":"profissional@example.test"}` |
| DELETE | `/api/studies/{studyId}/team/{userId}` | Responsável ou ADMIN |

O vínculo aceita somente PESQUISADOR/COORDENADOR ativo e não amplia suas permissões de perfil. Repetir a concessão é idempotente; a remoção devolve 204 e retira o acesso já na próxima requisição, inclusive com JWT emitido antes da remoção. Sem vínculo: 403. Profissional inativo/inexistente: 404. Perfil inválido para a equipe ou tentativa de remover o responsável: 422. Apenas responsável/ADMIN pode editar os metadados do estudo; pesquisadores criam estudos sob sua própria responsabilidade.

Os testes anteriormente reprovados do RF15 são executados com `RUN_RF15_DB_TESTS=true`, junto de `StudyPermissionsHttpTest`. Consulte a [regressão e matriz de permissões da task 3871](../docs/qa/pbi27-task3871-regressao/README.md).

## Endpoints de acompanhamento

| Método | Endpoint | Perfil |
|---|---|---|
| POST | `/api/studies/{studyId}/scheduled-visits` | COORDENADOR |
| GET | `/api/studies/{studyId}/scheduled-visits` | PESQUISADOR, COORDENADOR |
| PUT | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}` | COORDENADOR |
| PATCH | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/status` | COORDENADOR |
| GET | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/status-history` | PESQUISADOR, COORDENADOR |
| POST | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/results` | PESQUISADOR |
| GET | `/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/results` | PESQUISADOR, COORDENADOR |
| GET | `/api/studies/{studyId}/included-participants/{participantId}/history` | PESQUISADOR, COORDENADOR |

## Regras

- Um agendamento relaciona um participante já incluído e uma visita prevista do mesmo estudo.
- A data informada é `Instant` (ISO-8601, UTC), obrigatória e futura (`400` caso contrário). A data prevista pelo protocolo é apenas referência e não bloqueia o agendamento.
- Códigos: `404` estudo, participante ou visita prevista inexistentes no estudo; `409` agendamento duplicado (participante + visita prevista); `422` alteração de agendamento que não está `AGENDADA`.
- Só é possível alterar um agendamento que ainda esteja `AGENDADA`.
- As transições válidas são `AGENDADA -> REALIZADA`, `AGENDADA -> AUSENTE` e `AGENDADA -> CANCELADA`. Os estados finais não podem ser alterados novamente; transição inválida retorna `409`. O registro é bloqueado durante a operação (sem gravação concorrente).
- Cada transição grava usuário, estado anterior, novo estado e data/hora em `visit_status_history`.
- Resultados fictícios só podem ser registrados para visitas `REALIZADA`, e a atividade precisa pertencer à visita prevista vinculada ao agendamento. Há um resultado por atividade em cada agendamento.
- O histórico do participante é consultado pelo ID de `included_participants`, fica restrito ao estudo informado e retorna visitas por data/hora crescente e resultados por data de registro decrescente.

## Swagger

Com a aplicação em execução, consulte [Swagger UI](http://localhost:8080/swagger-ui.html).
