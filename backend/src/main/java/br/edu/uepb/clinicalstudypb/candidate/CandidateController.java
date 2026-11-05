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

/** RF08 — candidatos de um estudo. Cadastro: COORDENADOR. Consulta: COORDENADOR e PESQUISADOR. */
@RestController
@RequestMapping("/api/studies/{studyId}/candidates")
@Tag(name = "Candidatos", description = "Candidatos vinculados a um estudo (RF08). Use apenas dados fictícios.")
public class CandidateController {

    private final CandidateService candidateService;

    public CandidateController(CandidateService candidateService) {
        this.candidateService = candidateService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(summary = "Cadastrar candidato (COORDENADOR)")
    public CandidateResponse create(@PathVariable UUID studyId, @Valid @RequestBody CandidateRequest request) {
        return candidateService.create(studyId, request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Listar candidatos do estudo")
    public List<CandidateResponse> list(@PathVariable UUID studyId) {
        return candidateService.list(studyId);
    }

    @GetMapping("/{candidateId}")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Buscar candidato por id")
    public CandidateResponse get(@PathVariable UUID studyId, @PathVariable UUID candidateId) {
        return candidateService.get(studyId, candidateId);
    }
}
