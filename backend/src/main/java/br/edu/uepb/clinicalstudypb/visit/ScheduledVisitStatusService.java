package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/** Situação de comparecimento das visitas agendadas (RF13), com histórico das transições. */
@Service
public class ScheduledVisitStatusService {

    private final ScheduledVisitRepository visitRepository;
    private final VisitStatusHistoryRepository historyRepository;
    private final UserRepository userRepository;

    public ScheduledVisitStatusService(ScheduledVisitRepository visitRepository,
            VisitStatusHistoryRepository historyRepository, UserRepository userRepository) {
        this.visitRepository = visitRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
    }

    /**
     * Registra a situação da visita: AGENDADA → REALIZADA, AUSENTE ou CANCELADA, uma única vez.
     * Transição fora desse ciclo (repetir, voltar a AGENDADA ou sair de situação final) gera 409.
     * Cada transição grava situação anterior, nova situação, usuário e data/hora em
     * visit_status_history. O agendamento é bloqueado durante a operação, para que duas requisições
     * simultâneas não gravem transições diferentes.
     */
    @Transactional
    public ScheduledVisitResponse change(UUID studyId, UUID visitId, ScheduledVisitStatus target,
            String changedByEmail) {
        ScheduledVisit visit = visitRepository.findByIdAndStudyIdForUpdate(visitId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado"));
        ScheduledVisitStatus current = visit.getStatus();
        if (!current.canTransitionTo(target)) {
            throw new ConflictException(transitionMessage(current, target));
        }
        User actor = userRepository.findByEmail(changedByEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));

        VisitStatusHistory history = new VisitStatusHistory();
        history.setScheduledVisit(visit);
        history.setPreviousStatus(current);
        history.setNewStatus(target);
        history.setChangedBy(actor);
        historyRepository.save(history);

        visit.setStatus(target);
        return ScheduledVisitResponse.from(visitRepository.save(visit));
    }

    /** Transições registradas do agendamento, da mais antiga para a mais recente. */
    @Transactional(readOnly = true)
    public List<VisitStatusHistoryResponse> history(UUID studyId, UUID visitId) {
        if (!visitRepository.existsByIdAndStudyId(visitId, studyId)) {
            throw new ResourceNotFoundException("Agendamento não encontrado");
        }
        return historyRepository.findByScheduledVisitIdOrderByChangedAtAscIdAsc(visitId).stream()
                .map(VisitStatusHistoryResponse::from)
                .toList();
    }

    private String transitionMessage(ScheduledVisitStatus current, ScheduledVisitStatus target) {
        if (current.allowedNext().isEmpty()) {
            return "A visita está " + current + " e não pode mudar de situação";
        }
        String allowed = current.allowedNext().stream().map(Enum::name).collect(Collectors.joining(", "));
        return "Transição não permitida: " + current + " → " + target + ". Situações permitidas a partir de "
                + current + ": " + allowed;
    }
}
