package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class VisitAttendanceService {

    private final ScheduledVisitRepository visitRepository;
    private final VisitConfirmationRepository confirmationRepository;
    private final VisitRescheduleRequestRepository rescheduleRepository;
    private final ScheduledVisitService scheduledVisitService;
    private final UserRepository userRepository;
    private final StudyAccessService studyAccessService;
    private final Clock clock;

    public VisitAttendanceService(ScheduledVisitRepository visitRepository,
            VisitConfirmationRepository confirmationRepository,
            VisitRescheduleRequestRepository rescheduleRepository,
            ScheduledVisitService scheduledVisitService,
            UserRepository userRepository,
            StudyAccessService studyAccessService,
            Clock clock) {
        this.visitRepository = visitRepository;
        this.confirmationRepository = confirmationRepository;
        this.rescheduleRepository = rescheduleRepository;
        this.scheduledVisitService = scheduledVisitService;
        this.userRepository = userRepository;
        this.studyAccessService = studyAccessService;
        this.clock = clock;
    }

    @Transactional
    public VisitConfirmationResponse confirmAttendance(UUID scheduledVisitId,
            VisitConfirmationRequest payload, String email) {
        User user = activeUser(email);
        ScheduledVisit visit = lockParticipantVisit(scheduledVisitId, user.getId());
        validateVisitEligibleForAction(visit);

        if (confirmationRepository.existsByScheduledVisitId(visit.getId())) {
            throw new ConflictException("Presença já confirmada para esta visita");
        }
        if (rescheduleRepository.existsByScheduledVisitIdAndStatus(visit.getId(), RescheduleRequestStatus.PENDENTE)) {
            throw new ConflictException("Existe uma solicitação de reagendamento pendente para esta visita");
        }

        VisitConfirmation confirmation = new VisitConfirmation();
        confirmation.setScheduledVisit(visit);
        confirmation.setConfirmedBy(user);
        confirmation.setNote(normalize(payload == null ? null : payload.note()));
        confirmation.setConfirmedAt(Instant.now(clock));
        return VisitConfirmationResponse.from(confirmationRepository.save(confirmation));
    }

    @Transactional(readOnly = true)
    public VisitConfirmationResponse getMyConfirmation(UUID scheduledVisitId, String email) {
        User user = activeUser(email);
        ScheduledVisit visit = findParticipantVisit(scheduledVisitId, user.getId());
        VisitConfirmation confirmation = confirmationRepository.findByScheduledVisitId(visit.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Confirmação de presença não encontrada"));
        return VisitConfirmationResponse.from(confirmation);
    }

    @Transactional
    public VisitRescheduleRequestResponse requestReschedule(UUID scheduledVisitId,
            VisitRescheduleRequestPayload payload, String email) {
        User user = activeUser(email);
        ScheduledVisit visit = lockParticipantVisit(scheduledVisitId, user.getId());
        validateVisitEligibleForAction(visit);

        if (!payload.proposedAt().isAfter(Instant.now(clock))) {
            throw new BusinessException("A data proposta para reagendamento deve ser futura");
        }
        if (rescheduleRepository.existsByScheduledVisitIdAndStatus(visit.getId(), RescheduleRequestStatus.PENDENTE)) {
            throw new ConflictException("Já existe uma solicitação de reagendamento pendente para esta visita");
        }

        VisitRescheduleRequest request = new VisitRescheduleRequest();
        request.setScheduledVisit(visit);
        request.setRequestedBy(user);
        request.setProposedAt(payload.proposedAt());
        request.setReason(normalize(payload.reason()));
        request.setStatus(RescheduleRequestStatus.PENDENTE);
        request.setRequestedAt(Instant.now(clock));
        return VisitRescheduleRequestResponse.from(rescheduleRepository.save(request));
    }

    @Transactional(readOnly = true)
    public List<VisitRescheduleRequestResponse> listMyRescheduleRequests(String email, UUID studyId) {
        User user = activeUser(email);
        return rescheduleRepository.findAllByParticipantUserId(user.getId()).stream()
                .filter(r -> studyId == null || r.getScheduledVisit().getStudy().getId().equals(studyId))
                .map(VisitRescheduleRequestResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VisitConfirmationResponse> listStudyConfirmations(UUID studyId, Authentication actor) {
        studyAccessService.requireAccess(studyId, actor);
        return confirmationRepository.findAllByStudyId(studyId).stream()
                .map(VisitConfirmationResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VisitRescheduleRequestResponse> listStudyRescheduleRequests(UUID studyId, Authentication actor) {
        studyAccessService.requireAccess(studyId, actor);
        return rescheduleRepository.findAllByStudyId(studyId).stream()
                .map(VisitRescheduleRequestResponse::from)
                .toList();
    }

    @Transactional
    public VisitRescheduleRequestResponse processRescheduleRequest(UUID studyId, UUID requestId,
            VisitRescheduleDecisionRequest decision, Authentication actor) {
        studyAccessService.requireAccess(studyId, actor);
        User coordinator = activeUser(actor.getName());

        VisitRescheduleRequest request = rescheduleRepository.findByIdAndStudyIdForUpdate(requestId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Solicitação de reagendamento não encontrada neste estudo"));

        if (request.getStatus() != RescheduleRequestStatus.PENDENTE) {
            throw new ConflictException("Esta solicitação de reagendamento já foi processada");
        }

        ScheduledVisit visit = request.getScheduledVisit();
        request.setProcessedBy(coordinator);
        request.setProcessedAt(Instant.now(clock));
        request.setDecisionNote(normalize(decision.decisionNote()));

        if (decision.decision() == VisitRescheduleDecisionRequest.Decision.APROVAR) {
            if (!request.getProposedAt().isAfter(Instant.now(clock))) {
                throw new BusinessException("Não é possível aprovar reagendamento com data/hora passada");
            }
            scheduledVisitService.update(
                    studyId,
                    visit.getId(),
                    new ScheduledVisitRequest(
                            visit.getIncludedParticipant().getId(),
                            visit.getPlannedVisit().getId(),
                            request.getProposedAt()));
            confirmationRepository.deleteByScheduledVisitId(visit.getId());
            request.setStatus(RescheduleRequestStatus.APROVADA);
        } else {
            request.setStatus(RescheduleRequestStatus.REJEITADA);
        }

        return VisitRescheduleRequestResponse.from(rescheduleRepository.save(request));
    }

    private ScheduledVisit lockParticipantVisit(UUID scheduledVisitId, UUID userId) {
        ScheduledVisit visit = findParticipantVisit(scheduledVisitId, userId);
        return visitRepository.findByIdAndStudyIdForUpdate(scheduledVisitId, visit.getStudy().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado"));
    }

    private ScheduledVisit findParticipantVisit(UUID scheduledVisitId, UUID userId) {
        ScheduledVisit visit = visitRepository.findById(scheduledVisitId)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado"));
        IncludedParticipant participant = visit.getIncludedParticipant();
        if (participant.getUser() == null || !participant.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Agendamento não encontrado para o participante autenticado");
        }
        return visit;
    }

    private void validateVisitEligibleForAction(ScheduledVisit visit) {
        if (visit.getIncludedParticipant().isWithdrawn()) {
            throw new BusinessException("Participante retirado do estudo não pode confirmar ou reagendar visitas");
        }
        if (visit.getStatus() != ScheduledVisitStatus.AGENDADA) {
            throw new BusinessException("Ação permitida apenas para visitas na situação AGENDADA");
        }
        if (visit.getScheduledAt().isBefore(Instant.now(clock))) {
            throw new BusinessException("Não é possível confirmar ou reagendar uma visita com horário já vencido");
        }
    }

    private User activeUser(String email) {
        return userRepository.findByEmail(email)
                .filter(User::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));
    }

    private String normalize(String text) {
        return (text == null || text.isBlank()) ? null : text.trim();
    }
}
