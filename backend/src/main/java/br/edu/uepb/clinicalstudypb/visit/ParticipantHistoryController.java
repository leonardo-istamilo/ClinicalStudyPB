package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/included-participants/{participantId}/history")
@Tag(name = "Histórico do participante", description = "Histórico consolidado de visitas e resultados (RF15).")
public class ParticipantHistoryController {
    private final ParticipantHistoryService service;
    public ParticipantHistoryController(ParticipantHistoryService service) { this.service = service; }

    @GetMapping
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Consultar histórico de visitas e avaliações do participante")
    public ParticipantHistoryResponse getHistory(@PathVariable UUID studyId, @PathVariable UUID participantId) {
        return service.getHistory(studyId, participantId);
    }
}
