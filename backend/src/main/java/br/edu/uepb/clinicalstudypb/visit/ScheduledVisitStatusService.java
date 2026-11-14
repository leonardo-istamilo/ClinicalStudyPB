package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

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

    @Transactional
    public ScheduledVisitResponse change(UUID studyId, UUID visitId, ScheduledVisitStatusRequest request) {
        ScheduledVisit visit = visitRepository.findByIdAndStudyId(visitId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado"));
        ScheduledVisitStatus current = visit.getStatus();
        ScheduledVisitStatus next = request.status();
        if (current != ScheduledVisitStatus.AGENDADA ||
                (next != ScheduledVisitStatus.REALIZADA && next != ScheduledVisitStatus.AUSENTE
                        && next != ScheduledVisitStatus.CANCELADA)) {
            throw new BusinessException("Transição de situação não permitida: " + current + " -> " + next);
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User actor = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));
        VisitStatusHistory history = new VisitStatusHistory();
        history.setScheduledVisit(visit);
        history.setPreviousStatus(current);
        history.setNewStatus(next);
        history.setChangedBy(actor);
        historyRepository.save(history);
        visit.setStatus(next);
        return ScheduledVisitResponse.from(visitRepository.save(visit));
    }

    @Transactional(readOnly = true)
    public List<VisitStatusHistoryResponse> history(UUID studyId, UUID visitId) {
        if (!visitRepository.existsByIdAndStudyId(visitId, studyId))
            throw new ResourceNotFoundException("Agendamento não encontrado");
        return historyRepository.findByScheduledVisitIdOrderByChangedAtAscIdAsc(visitId).stream()
                .map(VisitStatusHistoryResponse::from).toList();
    }
}
