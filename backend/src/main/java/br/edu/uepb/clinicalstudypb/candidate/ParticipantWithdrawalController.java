package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@RequestMapping("/api/studies/{studyId}/included-participants/{participantId}/withdrawal")
@Tag(name = "Retirada de participante", description = "Retirada do participante do estudo (RF16).")
public class ParticipantWithdrawalController {

    private final ParticipantWithdrawalService service;

    public ParticipantWithdrawalController(ParticipantWithdrawalService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(
            summary = "Registrar retirada do participante (COORDENADOR)",
            description = "A data/hora é definida pelo servidor e o usuário autenticado fica registrado como "
                    + "responsável. A retirada é única e definitiva: as visitas ainda AGENDADA são canceladas e o "
                    + "participante deixa de aceitar novos agendamentos, alterações de agendamento e vínculo de "
                    + "usuário. Uma solicitação pendente de retirada é efetivada na mesma transação. "
                    + "Retorna 409 se o participante já foi retirado.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Retirada registrada",
                    content = @Content(schema = @Schema(implementation = WithdrawalResponse.class))),
            @ApiResponse(responseCode = "400", description = "Motivo longo demais ou identificador inválido",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas coordenadores podem registrar a retirada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Participante não incluído no estudo",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Participante já retirado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public WithdrawalResponse withdraw(
            @PathVariable UUID studyId, @PathVariable UUID participantId,
            @Valid @RequestBody(required = false) WithdrawalRequest request,
            Authentication authentication) {
        return service.withdraw(studyId, participantId, request, authentication.getName());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(
            summary = "Consultar a retirada do participante",
            description = "Retorna 404 se o participante não existir no estudo ou não tiver sido retirado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Retirada registrada",
                    content = @Content(schema = @Schema(implementation = WithdrawalResponse.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Perfil sem permissão de consulta",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Participante inexistente ou sem retirada",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public WithdrawalResponse get(@PathVariable UUID studyId, @PathVariable UUID participantId) {
        return service.get(studyId, participantId);
    }
}
