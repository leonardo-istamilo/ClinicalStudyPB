package br.edu.uepb.clinicalstudypb.candidate;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Solicitações de retirada voluntária", description = "Solicitação pelo participante e processamento pelo coordenador (RF20).")
public class ParticipantWithdrawalRequestController {
    private final ParticipantWithdrawalRequestService service;
    public ParticipantWithdrawalRequestController(ParticipantWithdrawalRequestService service) { this.service = service; }

    @PostMapping("/api/participant/studies/{studyId}/withdrawal-requests")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Solicitar retirada voluntária", description = "O participante ativo pode solicitar sua retirada do estudo ao qual está vinculado quando não há solicitação pendente, inclusive após rejeição.")
    public ParticipantWithdrawalRequestResponse request(@PathVariable UUID studyId,
            @Valid @RequestBody(required = false) ParticipantWithdrawalRequestPayload payload, Authentication auth) {
        return service.request(studyId, payload, auth.getName());
    }

    @GetMapping("/api/participant/studies/{studyId}/withdrawal-requests/me")
    @PreAuthorize("hasRole('PARTICIPANTE')")
    @Operation(summary = "Consultar minha solicitação de retirada mais recente")
    public ParticipantWithdrawalRequestResponse mine(@PathVariable UUID studyId, Authentication auth) {
        return service.getMine(studyId, auth.getName());
    }

    @GetMapping("/api/studies/{studyId}/withdrawal-requests")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR','ADMIN')")
    @Operation(summary = "Listar histórico de solicitações de retirada do estudo, das mais recentes às mais antigas")
    public List<ParticipantWithdrawalRequestResponse> list(@PathVariable UUID studyId, Authentication auth) {
        return service.list(studyId, auth);
    }

    @PatchMapping("/api/studies/{studyId}/withdrawal-requests/{requestId}/process")
    @PreAuthorize("hasRole('COORDENADOR') or hasRole('ADMIN')")
    @Operation(summary = "Processar solicitação de retirada", description = "Ao aprovar, efetiva a retirada pelo serviço RF16 e cancela as visitas ainda agendadas preservando o histórico.")
    public ParticipantWithdrawalRequestResponse process(@PathVariable UUID studyId, @PathVariable UUID requestId,
            @Valid @RequestBody WithdrawalRequestDecision decision, Authentication auth) {
        return service.process(studyId, requestId, decision, auth);
    }
}
