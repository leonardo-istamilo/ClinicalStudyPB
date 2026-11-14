package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/scheduled-visits")
@Tag(name = "Agendamentos", description = "Agendamento individual de visitas previstas para participantes (RF12).")
public class ScheduledVisitController {
    private final ScheduledVisitService service;
    public ScheduledVisitController(ScheduledVisitService service) { this.service = service; }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Agendar visita para participante incluído")
    @ApiResponses({
        @ApiResponse(responseCode="201", description="Agendamento criado"),
        @ApiResponse(responseCode="400", description="Dados inválidos", content=@Content(schema=@Schema(implementation=ApiError.class))),
        @ApiResponse(responseCode="403", description="Perfil sem permissão"),
        @ApiResponse(responseCode="404", description="Estudo, participante ou visita prevista não encontrados"),
        @ApiResponse(responseCode="409", description="Agendamento duplicado"),
        @ApiResponse(responseCode="422", description="Data fora da janela prevista")
    })
    public ScheduledVisitResponse create(@PathVariable UUID studyId, @Valid @RequestBody ScheduledVisitRequest request) {
        return service.create(studyId, request);
    }

    @GetMapping @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Consultar agendamentos do estudo")
    public List<ScheduledVisitResponse> list(@PathVariable UUID studyId) { return service.list(studyId); }

    @PutMapping("/{scheduledVisitId}") @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Alterar agendamento ainda não realizado")
    public ScheduledVisitResponse update(@PathVariable UUID studyId, @PathVariable UUID scheduledVisitId,
            @Valid @RequestBody ScheduledVisitRequest request) {
        return service.update(studyId, scheduledVisitId, request);
    }
}
