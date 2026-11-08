package br.edu.uepb.clinicalstudypb.candidate;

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
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/candidates/{candidateId}/consent")
@Tag(name = "Consentimento", description = "Registro e consulta da decisão simulada de consentimento (RF10).")
public class CandidateConsentController {

    private final CandidateConsentService consentService;

    public CandidateConsentController(CandidateConsentService consentService) {
        this.consentService = consentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(
            summary = "Registrar decisão simulada de consentimento (COORDENADOR)",
            description = "O corpo pode ser omitido para compatibilidade; nesse caso, registra ACEITO. "
                    + "Use somente observações fictícias, sem dados clínicos reais.")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
            required = false,
            description = "Decisão e observação fictícias. Omitir o corpo registra ACEITO.",
            content = @Content(schema = @Schema(implementation = CandidateConsentRequest.class)))
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Decisão de consentimento registrada",
                    content = @Content(schema = @Schema(implementation = CandidateConsentResponse.class))),
            @ApiResponse(responseCode = "400", description = "Decisão ausente ou observação maior que 500 caracteres",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas coordenadores podem registrar consentimento",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Candidato ou usuário autenticado não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Consentimento já registrado para o candidato",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "422", description = "Candidato ou estudo em situação incompatível",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public CandidateConsentResponse accept(
            @PathVariable UUID studyId,
            @PathVariable UUID candidateId,
            @Valid @RequestBody(required = false) CandidateConsentRequest request,
            Authentication authentication) {
        return consentService.accept(studyId, candidateId, request, authentication.getName());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(
            summary = "Consultar consentimento registrado do candidato",
            description = "Retorna 404 se o candidato não existir no estudo ou se ainda não tiver consentimento registrado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Decisão simulada do candidato",
                    content = @Content(schema = @Schema(implementation = CandidateConsentResponse.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Perfil sem permissão para consultar consentimento",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Candidato ou consentimento não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public CandidateConsentResponse get(
            @PathVariable UUID studyId, @PathVariable UUID candidateId) {
        return consentService.get(studyId, candidateId);
    }
}
