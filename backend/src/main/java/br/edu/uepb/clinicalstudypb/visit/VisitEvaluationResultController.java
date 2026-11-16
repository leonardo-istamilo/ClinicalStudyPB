package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/results")
@Tag(name = "Resultados de avaliações", description = "Resultados fictícios das atividades de visitas (RF14).")
public class VisitEvaluationResultController {
    private final VisitEvaluationResultService service;
    public VisitEvaluationResultController(VisitEvaluationResultService service) { this.service = service; }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Registrar resultado fictício de atividade")
    public VisitEvaluationResultResponse create(@PathVariable UUID studyId, @PathVariable UUID scheduledVisitId,
            @Valid @RequestBody VisitEvaluationResultRequest request) {
        return service.create(studyId, scheduledVisitId, request);
    }

    @GetMapping @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Consultar resultados do agendamento")
    public List<VisitEvaluationResultResponse> list(@PathVariable UUID studyId, @PathVariable UUID scheduledVisitId) {
        return service.list(studyId, scheduledVisitId);
    }
}
