package br.edu.uepb.clinicalstudypb.participant;

import br.edu.uepb.clinicalstudypb.exception.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/me")
@Tag(name = "Área do participante", description = "Estudos e visitas do próprio participante (RF17/RF18). "
        + "O usuário é identificado pelo token JWT; nenhum identificador de usuário é aceito.")
public class ParticipantPortalController {

    private final ParticipantPortalService service;

    public ParticipantPortalController(ParticipantPortalService service) {
        this.service = service;
    }

    @GetMapping("/studies")
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Meus estudos (PARTICIPANTE)",
            description = "Estudos em que o usuário autenticado está incluído, do mais recente para o mais antigo. "
                    + "Retorna lista vazia se o usuário não estiver vinculado a nenhuma inclusão. "
                    + "Estudos dos quais o participante foi retirado são retornados com withdrawn=true.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Estudos do participante",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = MyStudyResponse.class)))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas usuários com perfil PARTICIPANTE",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<MyStudyResponse> myStudies(Authentication authentication) {
        return service.myStudies(authentication.getName());
    }

    @GetMapping("/visits")
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Minhas próximas visitas e histórico (PARTICIPANTE)",
            description = "upcoming: visitas AGENDADA ainda por vir, da mais próxima para a mais distante. "
                    + "history: demais visitas (REALIZADA, AUSENTE, CANCELADA e agendamentos vencidos sem situação "
                    + "registrada), da mais recente para a mais antiga. O parâmetro opcional studyId restringe a um "
                    + "estudo. Somente visitas do usuário autenticado são retornadas.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Próximas visitas e histórico",
                    content = @Content(schema = @Schema(implementation = MyVisitsResponse.class))),
            @ApiResponse(responseCode = "400", description = "studyId inválido",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas usuários com perfil PARTICIPANTE",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public MyVisitsResponse myVisits(Authentication authentication,
            @RequestParam(required = false) UUID studyId) {
        return service.myVisits(authentication.getName(), studyId);
    }
}
