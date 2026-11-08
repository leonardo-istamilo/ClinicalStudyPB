package br.edu.uepb.clinicalstudypb.visit;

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
@RequestMapping("/api/studies/{studyId}/visits")
@Tag(name = "Visitas previstas (RF06)",
        description = "Cronograma de visitas previsto no protocolo; não são agendamentos de participantes.")
public class PlannedVisitController {

    private final PlannedVisitService plannedVisitService;

    public PlannedVisitController(PlannedVisitService plannedVisitService) {
        this.plannedVisitService = plannedVisitService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Criar visita prevista (PESQUISADOR)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Visita prevista criada"),
            @ApiResponse(responseCode = "400", description = "Nome ou dados da visita inválidos",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória"),
            @ApiResponse(responseCode = "403", description = "Apenas pesquisadores podem criar visitas"),
            @ApiResponse(responseCode = "404", description = "Estudo não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Ordem já usada neste estudo",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public PlannedVisitResponse create(
            @PathVariable UUID studyId, @Valid @RequestBody PlannedVisitRequest request) {
        return plannedVisitService.create(studyId, request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Listar visitas previstas e atividades do estudo")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Visitas previstas em ordem"),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória"),
            @ApiResponse(responseCode = "403", description = "Perfil sem permissão para consultar visitas"),
            @ApiResponse(responseCode = "404", description = "Estudo não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<PlannedVisitResponse> list(@PathVariable UUID studyId) {
        return plannedVisitService.list(studyId);
    }

    @PutMapping("/{visitId}")
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Alterar visita prevista (PESQUISADOR)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Visita prevista atualizada"),
            @ApiResponse(responseCode = "400", description = "Nome ou dados da visita inválidos",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória"),
            @ApiResponse(responseCode = "403", description = "Apenas pesquisadores podem alterar visitas"),
            @ApiResponse(responseCode = "404", description = "Visita prevista não encontrada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Ordem já usada neste estudo",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public PlannedVisitResponse update(
            @PathVariable UUID studyId,
            @PathVariable UUID visitId,
            @Valid @RequestBody PlannedVisitRequest request) {
        return plannedVisitService.update(studyId, visitId, request);
    }
}
