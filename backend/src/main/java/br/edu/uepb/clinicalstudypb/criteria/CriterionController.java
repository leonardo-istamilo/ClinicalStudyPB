package br.edu.uepb.clinicalstudypb.criteria;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/** RF05 — critérios de inclusão e exclusão. Escrita: PESQUISADOR. Leitura: PESQUISADOR e COORDENADOR. */
@RestController
@RequestMapping("/api/studies/{studyId}/criteria")
@Tag(name = "Critérios do estudo", description = "Critérios de inclusão e exclusão de um estudo (RF05)")
public class CriterionController {

    private final CriterionService criterionService;

    public CriterionController(CriterionService criterionService) {
        this.criterionService = criterionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Cadastrar critério (PESQUISADOR)")
    public CriterionResponse create(@PathVariable UUID studyId, @Valid @RequestBody CriterionRequest request) {
        return criterionService.create(studyId, request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Listar critérios do estudo (filtro opcional por tipo)")
    public List<CriterionResponse> list(@PathVariable UUID studyId,
                                        @RequestParam(required = false) CriterionType type) {
        return criterionService.list(studyId, type);
    }

    @PutMapping("/{criterionId}")
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Alterar critério (PESQUISADOR)")
    public CriterionResponse update(@PathVariable UUID studyId, @PathVariable UUID criterionId,
                                    @Valid @RequestBody CriterionRequest request) {
        return criterionService.update(studyId, criterionId, request);
    }
}
