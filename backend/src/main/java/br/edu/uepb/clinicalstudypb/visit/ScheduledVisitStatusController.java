package br.edu.uepb.clinicalstudypb.visit;

import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Situação das visitas", description = "Transições e auditoria de comparecimento (RF13).")
@RequestMapping("/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}")
public class ScheduledVisitStatusController {
    private final ScheduledVisitStatusService service;
    public ScheduledVisitStatusController(ScheduledVisitStatusService service) { this.service = service; }

    @PatchMapping("/status")
    @Operation(summary = "Atualizar situação da visita (REALIZADA, AUSENTE ou CANCELADA)")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    public ScheduledVisitResponse change(@PathVariable UUID studyId, @PathVariable UUID scheduledVisitId,
            @Valid @RequestBody ScheduledVisitStatusRequest request) {
        return service.change(studyId, scheduledVisitId, request);
    }

    @GetMapping("/status-history")
    @Operation(summary = "Consultar histórico de transições de situação")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    public List<VisitStatusHistoryResponse> history(@PathVariable UUID studyId, @PathVariable UUID scheduledVisitId) {
        return service.history(studyId, scheduledVisitId);
    }
}
