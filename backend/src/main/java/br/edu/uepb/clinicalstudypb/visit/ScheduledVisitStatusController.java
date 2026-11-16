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
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}")
@Tag(name = "Situação das visitas", description = "Transições e auditoria de comparecimento (RF13).")
public class ScheduledVisitStatusController {

    private final ScheduledVisitStatusService service;

    public ScheduledVisitStatusController(ScheduledVisitStatusService service) {
        this.service = service;
    }

    @PatchMapping("/status")
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(summary = "Registrar situação da visita (COORDENADOR)",
            description = "Ciclo: AGENDADA → REALIZADA, AUSENTE ou CANCELADA, uma única vez. As situações finais "
                    + "não retornam; outra transição retorna 409. Cada transição fica registrada no histórico.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Situação registrada",
                    content = @Content(schema = @Schema(implementation = ScheduledVisitResponse.class))),
            @ApiResponse(responseCode = "400", description = "Situação ausente ou inexistente",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas coordenadores podem registrar a situação",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Agendamento ou usuário autenticado não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Transição de situação não permitida",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public ScheduledVisitResponse change(
            @PathVariable UUID studyId,
            @PathVariable UUID scheduledVisitId,
            @Valid @RequestBody ScheduledVisitStatusRequest request,
            Authentication authentication) {
        return service.change(studyId, scheduledVisitId, request.status(), authentication.getName());
    }

    @GetMapping("/status-history")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Consultar histórico de transições de situação",
            description = "Da transição mais antiga para a mais recente. Lista vazia enquanto a visita estiver AGENDADA.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Transições registradas",
                    content = @Content(array = @ArraySchema(
                            schema = @Schema(implementation = VisitStatusHistoryResponse.class)))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Perfil sem permissão de consulta",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Agendamento não encontrado no estudo",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<VisitStatusHistoryResponse> history(@PathVariable UUID studyId, @PathVariable UUID scheduledVisitId) {
        return service.history(studyId, scheduledVisitId);
    }
}
