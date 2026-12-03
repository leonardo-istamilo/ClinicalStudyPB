package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Confirmação e reagendamento de visitas",
        description = "Confirmação de presença e solicitações de reagendamento pelo participante e processamento pelo coordenador (RF19).")
public class VisitAttendanceController {

    private final VisitAttendanceService service;

    public VisitAttendanceController(VisitAttendanceService service) {
        this.service = service;
    }

    @PostMapping("/api/me/visits/{scheduledVisitId}/confirmation")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Confirmar presença em visita agendada (PARTICIPANTE)",
            description = "Registra a confirmação única de presença do participante autenticado para uma visita AGENDADA futura.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Presença confirmada",
                    content = @Content(schema = @Schema(implementation = VisitConfirmationResponse.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas usuários com perfil PARTICIPANTE",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Visita não encontrada ou não vinculada ao participante",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Presença já confirmada ou reagendamento pendente",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "422", description = "Visita fora de AGENDADA, vencida ou participante retirado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public VisitConfirmationResponse confirm(@PathVariable UUID scheduledVisitId,
            @Valid @RequestBody(required = false) VisitConfirmationRequest payload,
            Authentication auth) {
        return service.confirmAttendance(scheduledVisitId, payload, auth.getName());
    }

    @GetMapping("/api/me/visits/{scheduledVisitId}/confirmation")
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Consultar confirmação de presença da visita (PARTICIPANTE)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Confirmação encontrada",
                    content = @Content(schema = @Schema(implementation = VisitConfirmationResponse.class))),
            @ApiResponse(responseCode = "404", description = "Visita ou confirmação não encontrada",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public VisitConfirmationResponse getMyConfirmation(@PathVariable UUID scheduledVisitId, Authentication auth) {
        return service.getMyConfirmation(scheduledVisitId, auth.getName());
    }

    @PostMapping("/api/me/visits/{scheduledVisitId}/reschedule-requests")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Solicitar reagendamento de visita (PARTICIPANTE)",
            description = "Cria solicitação PENDENTE com nova data/hora futura. Impede mais de uma solicitação pendente para a mesma visita.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Solicitação registrada",
                    content = @Content(schema = @Schema(implementation = VisitRescheduleRequestResponse.class))),
            @ApiResponse(responseCode = "400", description = "Data proposta ausente ou passada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Visita não encontrada ou sem vínculo com o participante",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Já existe solicitação pendente para a visita",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "422", description = "Regra de negócio violada",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public VisitRescheduleRequestResponse requestReschedule(@PathVariable UUID scheduledVisitId,
            @Valid @RequestBody VisitRescheduleRequestPayload payload,
            Authentication auth) {
        return service.requestReschedule(scheduledVisitId, payload, auth.getName());
    }

    @GetMapping("/api/me/reschedule-requests")
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Acompanhar minhas solicitações de reagendamento (PARTICIPANTE)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lista de solicitações do participante",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = VisitRescheduleRequestResponse.class))))
    })
    public List<VisitRescheduleRequestResponse> listMine(Authentication auth,
            @RequestParam(required = false) UUID studyId) {
        return service.listMyRescheduleRequests(auth.getName(), studyId);
    }

    @GetMapping("/api/studies/{studyId}/visit-confirmations")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR','ADMIN')")
    @Operation(summary = "Listar confirmações de presença do estudo")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Confirmações do estudo (lista vazia quando não houver registros)",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = VisitConfirmationResponse.class)))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Sem acesso ao estudo",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Estudo não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<VisitConfirmationResponse> listConfirmations(@PathVariable UUID studyId, Authentication auth) {
        return service.listStudyConfirmations(studyId, auth);
    }

    @GetMapping("/api/studies/{studyId}/reschedule-requests")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR','ADMIN')")
    @Operation(summary = "Listar solicitações de reagendamento do estudo")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Solicitações de reagendamento do estudo",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = VisitRescheduleRequestResponse.class)))),
            @ApiResponse(responseCode = "403", description = "Sem acesso ao estudo",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Estudo não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<VisitRescheduleRequestResponse> listByStudy(@PathVariable UUID studyId, Authentication auth) {
        return service.listStudyRescheduleRequests(studyId, auth);
    }

    @PatchMapping("/api/studies/{studyId}/reschedule-requests/{requestId}/process")
    @PreAuthorize("hasRole('COORDENADOR') or hasRole('ADMIN')")
    @Operation(summary = "Processar solicitação de reagendamento (COORDENADOR/ADMIN)",
            description = "Aprova (atualizando o agendamento pelas regras do RF12) ou rejeita uma solicitação PENDENTE.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Solicitação processada",
                    content = @Content(schema = @Schema(implementation = VisitRescheduleRequestResponse.class))),
            @ApiResponse(responseCode = "404", description = "Estudo ou solicitação não encontrada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Solicitação já processada anteriormente",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "422", description = "Regra de agendamento não atendida",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public VisitRescheduleRequestResponse process(@PathVariable UUID studyId,
            @PathVariable UUID requestId,
            @Valid @RequestBody VisitRescheduleDecisionRequest decision,
            Authentication auth) {
        return service.processRescheduleRequest(studyId, requestId, decision, auth);
    }
}
