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
@RequestMapping("/api/studies/{studyId}/visits/{visitId}/activities")
@Tag(name = "Atividades previstas (RF06)", description = "Atividades planejadas dentro de cada visita prevista.")
public class VisitActivityController {

    private final VisitActivityService visitActivityService;

    public VisitActivityController(VisitActivityService visitActivityService) {
        this.visitActivityService = visitActivityService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Criar atividade prevista (PESQUISADOR)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Atividade prevista criada"),
            @ApiResponse(responseCode = "400", description = "Nome ou dados da atividade inválidos",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória"),
            @ApiResponse(responseCode = "403", description = "Apenas pesquisadores podem criar atividades"),
            @ApiResponse(responseCode = "404", description = "Visita prevista não encontrada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Ordem já usada nesta visita",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public VisitActivityResponse create(
            @PathVariable UUID studyId,
            @PathVariable UUID visitId,
            @Valid @RequestBody VisitActivityRequest request) {
        return visitActivityService.create(studyId, visitId, request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Listar atividades previstas da visita")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Atividades previstas em ordem"),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória"),
            @ApiResponse(responseCode = "403", description = "Perfil sem permissão para consultar atividades"),
            @ApiResponse(responseCode = "404", description = "Visita prevista não encontrada",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public List<VisitActivityResponse> list(@PathVariable UUID studyId, @PathVariable UUID visitId) {
        return visitActivityService.list(studyId, visitId);
    }

    @PutMapping("/{activityId}")
    @PreAuthorize("hasRole('PESQUISADOR')")
    @Operation(summary = "Alterar atividade prevista (PESQUISADOR)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Atividade prevista atualizada"),
            @ApiResponse(responseCode = "400", description = "Nome ou dados da atividade inválidos",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória"),
            @ApiResponse(responseCode = "403", description = "Apenas pesquisadores podem alterar atividades"),
            @ApiResponse(responseCode = "404", description = "Visita ou atividade não encontrada",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "Ordem já usada nesta visita",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public VisitActivityResponse update(
            @PathVariable UUID studyId,
            @PathVariable UUID visitId,
            @PathVariable UUID activityId,
            @Valid @RequestBody VisitActivityRequest request) {
        return visitActivityService.update(studyId, visitId, activityId, request);
    }
}
