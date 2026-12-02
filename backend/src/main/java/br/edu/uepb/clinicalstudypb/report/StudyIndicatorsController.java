package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.exception.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/indicators")
@Tag(name = "Indicadores do estudo", description = "Indicadores agregados de acompanhamento do estudo (RF21).")
public class StudyIndicatorsController {

    private final StudyIndicatorsService service;

    public StudyIndicatorsController(StudyIndicatorsService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR','ADMIN')")
    @Operation(summary = "Consultar indicadores de acompanhamento do estudo",
            description = "Retorna totais agregados de candidatos, participantes incluídos (ativos e retirados) e visitas por situação.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Indicadores consolidados",
                    content = @Content(schema = @Schema(implementation = StudyIndicatorsResponse.class))),
            @ApiResponse(responseCode = "401", description = "Autenticação obrigatória",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Perfil ou vínculo sem acesso ao estudo",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Estudo não encontrado",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    public StudyIndicatorsResponse getIndicators(@PathVariable UUID studyId, Authentication authentication) {
        return service.getIndicators(studyId, authentication);
    }
}
