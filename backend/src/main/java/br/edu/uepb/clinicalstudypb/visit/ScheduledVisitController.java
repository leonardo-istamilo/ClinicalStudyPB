package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/scheduled-visits")
@Tag(name = "Agendamentos", description = "Agendamento individual de visitas previstas para participantes (RF12). "
        + "Não confunda com o cronograma do protocolo (RF06).")
public class ScheduledVisitController {

    private final ScheduledVisitService service;

    public ScheduledVisitController(ScheduledVisitService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(summary = "Agendar visita para participante incluído (COORDENADOR)",
            description = "A visita nasce AGENDADA. Retorna 404 se o estudo, o participante incluído ou a visita "
                    + "prevista não existirem no estudo e 409 se o participante já tiver agendamento para a visita.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Agendamento criado",
                    content = @Content(schema = @Schema(implementation = ScheduledVisitResponse.class))),
            @ApiResponse(responseCode = "400", description = "Campo ausente ou data/hora inválida ou passada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas coordenadores podem agendar visitas",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Estudo, participante ou visita prevista não encontrados",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Agendamento duplicado para participante e visita",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public ScheduledVisitResponse create(
            @PathVariable UUID studyId, @Valid @RequestBody ScheduledVisitRequest request) {
        return service.create(studyId, request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Consultar agendamentos do estudo",
            description = "Ordem cronológica crescente (data/hora do agendamento).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lista de agendamentos",
                    content = @Content(array = @ArraySchema(
                            schema = @Schema(implementation = ScheduledVisitResponse.class)))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Perfil sem permissão de consulta",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Estudo não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<ScheduledVisitResponse> list(@PathVariable UUID studyId) {
        return service.list(studyId);
    }

    @PutMapping("/{scheduledVisitId}")
    @PreAuthorize("hasRole('COORDENADOR')")
    @Operation(summary = "Alterar agendamento ainda AGENDADA (COORDENADOR)",
            description = "Só é permitido enquanto a situação for AGENDADA (422 nos demais casos).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Agendamento atualizado",
                    content = @Content(schema = @Schema(implementation = ScheduledVisitResponse.class))),
            @ApiResponse(responseCode = "400", description = "Campo ausente ou data/hora inválida ou passada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Apenas coordenadores podem alterar agendamentos",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Agendamento, participante ou visita prevista não encontrados",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Agendamento duplicado para participante e visita",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "422", description = "Agendamento fora da situação AGENDADA",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public ScheduledVisitResponse update(
            @PathVariable UUID studyId,
            @PathVariable UUID scheduledVisitId,
            @Valid @RequestBody ScheduledVisitRequest request) {
        return service.update(studyId, scheduledVisitId, request);
    }
}
