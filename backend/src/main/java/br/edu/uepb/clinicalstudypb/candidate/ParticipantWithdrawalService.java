package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisit;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import br.edu.uepb.clinicalstudypb.visit.VisitStatusHistory;
import br.edu.uepb.clinicalstudypb.visit.VisitStatusHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Retirada de participante do estudo (RF16).
 *
 * <p>A retirada é definitiva e única por participante. Ao registrá-la, as visitas ainda AGENDADA são
 * canceladas (com registro em {@code visit_status_history}) e, a partir daí, o participante não recebe
 * novos agendamentos, não tem agendamentos alterados e não pode ser vinculado a um usuário.
 * Visitas já REALIZADA, AUSENTE ou CANCELADA e seus resultados permanecem como histórico.
 */
@Service
public class ParticipantWithdrawalService {

    private final IncludedParticipantRepository participantRepository;
    private final ParticipantWithdrawalRequestRepository requestRepository;
    private final ScheduledVisitRepository visitRepository;
    private final VisitStatusHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    public ParticipantWithdrawalService(IncludedParticipantRepository participantRepository,
            ParticipantWithdrawalRequestRepository requestRepository,
            ScheduledVisitRepository visitRepository, VisitStatusHistoryRepository historyRepository,
            UserRepository userRepository, Clock clock) {
        this.participantRepository = participantRepository;
        this.requestRepository = requestRepository;
        this.visitRepository = visitRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.clock = clock;
    }

    @Transactional
    public WithdrawalResponse withdraw(UUID studyId, UUID participantId, WithdrawalRequest request,
            String registeredByEmail) {
        IncludedParticipant participant = participantRepository.findByIdAndStudyIdForUpdate(participantId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Participante não incluído neste estudo"));
        if (participant.isWithdrawn()) {
            throw new ConflictException("O participante já foi retirado do estudo");
        }
        User actor = userRepository.findByEmail(registeredByEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));

        WithdrawalResponse result = withdrawLockedParticipant(participant, request, actor);
        requestRepository.findByParticipantIdAndStatus(participantId, WithdrawalRequestStatus.PENDENTE)
                .ifPresent(pending -> pending.recordDecision(WithdrawalRequestStatus.EFETIVADA, actor, result.withdrawnAt()));
        return result;
    }

    // O chamador valida a inclusão ativa e mantém seu bloqueio até concluir a retirada e a decisão.
    WithdrawalResponse withdrawLockedParticipant(IncludedParticipant participant, WithdrawalRequest request, User actor) {
        Instant now = Instant.now(clock);
        participant.setWithdrawnAt(now);
        participant.setWithdrawnBy(actor);
        participant.setWithdrawalReason(normalizeReason(request == null ? null : request.reason()));
        participantRepository.save(participant);

        List<ScheduledVisit> pending = visitRepository.findByParticipantAndStatusForUpdate(
                participant.getId(), participant.getStudy().getId(), ScheduledVisitStatus.AGENDADA);
        for (ScheduledVisit visit : pending) {
            VisitStatusHistory history = new VisitStatusHistory();
            history.setScheduledVisit(visit);
            history.setPreviousStatus(ScheduledVisitStatus.AGENDADA);
            history.setNewStatus(ScheduledVisitStatus.CANCELADA);
            history.setChangedBy(actor);
            historyRepository.save(history);
            visit.setStatus(ScheduledVisitStatus.CANCELADA);
            visitRepository.save(visit);
        }
        return WithdrawalResponse.from(participant, pending.size());
    }

    /** Consulta a retirada registrada; 404 se o participante não existir no estudo ou não tiver sido retirado. */
    @Transactional(readOnly = true)
    public WithdrawalResponse get(UUID studyId, UUID participantId) {
        IncludedParticipant participant = participantRepository.findByIdAndStudyId(participantId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Participante não incluído neste estudo"));
        if (!participant.isWithdrawn()) {
            throw new ResourceNotFoundException("O participante não foi retirado do estudo");
        }
        return WithdrawalResponse.from(participant, 0);
    }

    private String normalizeReason(String reason) {
        return reason == null || reason.isBlank() ? null : reason.trim();
    }
}
