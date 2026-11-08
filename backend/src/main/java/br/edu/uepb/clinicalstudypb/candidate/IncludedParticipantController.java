package br.edu.uepb.clinicalstudypb.candidate;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/candidates/{candidateId}/inclusion")
@Tag(name = "Participantes incluídos", description = "Inclusão transacional de candidato elegível (RF11).")
public class IncludedParticipantController {

    private final IncludedParticipantService includedParticipantService;

    public IncludedParticipantController(IncludedParticipantService includedParticipantService) {
        this.includedParticipantService = includedParticipantService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(summary = "Incluir candidato elegível no estudo (COORDENADOR)")
    public IncludedParticipantResponse include(
            @PathVariable UUID studyId, @PathVariable UUID candidateId) {
        return includedParticipantService.include(studyId, candidateId);
    }
}
