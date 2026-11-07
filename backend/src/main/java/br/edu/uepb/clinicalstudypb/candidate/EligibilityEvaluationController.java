package br.edu.uepb.clinicalstudypb.candidate;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/candidates/{candidateId}/evaluations")
@Tag(name = "Avaliações de elegibilidade", description = "Avaliação por critérios do estudo (RF09).")
public class EligibilityEvaluationController {

    private final EligibilityEvaluationService evaluationService;

    public EligibilityEvaluationController(EligibilityEvaluationService evaluationService) {
        this.evaluationService = evaluationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(summary = "Registrar avaliação de elegibilidade (COORDENADOR)")
    public EvaluationResponse create(
            @PathVariable UUID studyId,
            @PathVariable UUID candidateId,
            @Valid @RequestBody EvaluationRequest request) {
        return evaluationService.create(studyId, candidateId, request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Consultar histórico de avaliações do candidato")
    public List<EvaluationResponse> list(
            @PathVariable UUID studyId, @PathVariable UUID candidateId) {
        return evaluationService.list(studyId, candidateId);
    }

    @GetMapping("/{evaluationId}")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Consultar avaliação de elegibilidade")
    public EvaluationResponse get(
            @PathVariable UUID studyId,
            @PathVariable UUID candidateId,
            @PathVariable UUID evaluationId) {
        return evaluationService.get(studyId, candidateId, evaluationId);
    }
}
