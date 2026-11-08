package br.edu.uepb.clinicalstudypb.candidate;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/candidates/{candidateId}/consent")
@Tag(name = "Consentimento", description = "Registro simulado de aceite de consentimento (RF10).")
public class CandidateConsentController {

    private final CandidateConsentService consentService;

    public CandidateConsentController(CandidateConsentService consentService) {
        this.consentService = consentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(summary = "Registrar aceite simulado de consentimento (COORDENADOR)")
    public CandidateConsentResponse accept(
            @PathVariable UUID studyId, @PathVariable UUID candidateId) {
        return consentService.accept(studyId, candidateId);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(
            summary = "Consultar consentimento registrado do candidato",
            description = "Retorna 404 se o candidato não existir no estudo ou se ainda não tiver consentimento registrado.")
    public CandidateConsentResponse get(
            @PathVariable UUID studyId, @PathVariable UUID candidateId) {
        return consentService.get(studyId, candidateId);
    }
}
