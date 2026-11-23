package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}")
@Tag(name = "Participantes incluídos", description = "Inclusão transacional de candidato elegível (RF11).")
public class IncludedParticipantController {

    private final IncludedParticipantService includedParticipantService;

    public IncludedParticipantController(IncludedParticipantService includedParticipantService) {
        this.includedParticipantService = includedParticipantService;
    }

    @PostMapping("/candidates/{candidateId}/inclusion")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(
            summary = "Incluir candidato elegível no estudo (COORDENADOR)",
            description = "Retorna 409 se o candidato já estiver incluído ou se o limite de vagas foi atingido. "
                    + "Retorna 422 se não houver avaliação ELEGIVEL mais recente ou consentimento aceito.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Candidato incluído com sucesso",
                    content = @Content(schema = @Schema(implementation = IncludedParticipantResponse.class))),
            @ApiResponse(responseCode = "400", description = "Identificador de estudo ou candidato inválido",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas coordenadores podem incluir candidatos",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Estudo ou candidato não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Candidato já incluído ou limite de vagas atingido",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "422",
                    description = "Avaliação ausente/não elegível ou consentimento não aceito",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public IncludedParticipantResponse include(
            @PathVariable UUID studyId, @PathVariable UUID candidateId) {
        return includedParticipantService.include(studyId, candidateId);
    }

    @PutMapping("/included-participants/{participantId}/user")
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(
            summary = "Vincular usuário PARTICIPANTE ao participante incluído (COORDENADOR)",
            description = "Associa o usuário autenticável ao registro de inclusão, permitindo que ele consulte "
                    + "os próprios estudos e visitas (RF17). Repetir o mesmo vínculo é idempotente. "
                    + "Retorna 404 se o participante ou o usuário não existirem, 409 se o participante ou o "
                    + "usuário já estiverem vinculados e 422 se o usuário não for um PARTICIPANTE ativo ou se o "
                    + "participante já tiver sido retirado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Vínculo registrado",
                    content = @Content(schema = @Schema(implementation = IncludedParticipantResponse.class))),
            @ApiResponse(responseCode = "400", description = "Usuário ausente ou identificador inválido",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas coordenadores podem vincular usuários",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Participante (no estudo) ou usuário não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Participante ou usuário já vinculado",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "422",
                    description = "Usuário inativo ou sem perfil PARTICIPANTE; participante retirado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public IncludedParticipantResponse linkUser(
            @PathVariable UUID studyId, @PathVariable UUID participantId,
            @Valid @RequestBody IncludedParticipantUserRequest request) {
        return includedParticipantService.linkUser(studyId, participantId, request.userId());
    }

    @GetMapping("/included-participants")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(
            summary = "Listar participantes incluídos no estudo",
            description = "Retorna os participantes incluídos, do mais antigo para o mais recente. "
                    + "Lista vazia se ainda não houver inclusões. Retorna 404 se o estudo não existir.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lista de participantes incluídos",
                    content = @Content(array = @ArraySchema(
                            schema = @Schema(implementation = IncludedParticipantResponse.class)))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Perfil sem permissão de consulta",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Estudo não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<IncludedParticipantResponse> list(@PathVariable UUID studyId) {
        return includedParticipantService.listByStudy(studyId);
    }
}
