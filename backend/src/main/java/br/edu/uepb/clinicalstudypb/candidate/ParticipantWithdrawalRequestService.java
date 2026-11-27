package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.Authentication;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ParticipantWithdrawalRequestService {
    private final IncludedParticipantRepository participants;
    private final ParticipantWithdrawalRequestRepository requests;
    private final UserRepository users;
    private final ParticipantWithdrawalService withdrawalService;
    private final StudyAccessService studyAccess;
    private final Clock clock;

    public ParticipantWithdrawalRequestService(IncludedParticipantRepository participants,
            ParticipantWithdrawalRequestRepository requests, UserRepository users,
            ParticipantWithdrawalService withdrawalService, StudyAccessService studyAccess, Clock clock) {
        this.participants = participants;
        this.requests = requests;
        this.users = users;
        this.withdrawalService = withdrawalService;
        this.studyAccess = studyAccess;
        this.clock = clock;
    }

    @Transactional
    public ParticipantWithdrawalRequestResponse request(UUID studyId, ParticipantWithdrawalRequestPayload payload,
            String email) {
        User user = activeUser(email);
        IncludedParticipant participant = participants.findByStudyIdAndUserIdForUpdate(studyId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Participante não possui vínculo ativo com este estudo"));
        if (participant.isWithdrawn()) throw new ConflictException("Participante já foi retirado do estudo");
        if (requests.findByParticipantId(participant.getId()).isPresent())
            throw new ConflictException("Já existe uma solicitação de retirada para este participante");
        ParticipantWithdrawalRequest request = new ParticipantWithdrawalRequest();
        request.setParticipant(participant);
        request.setRequestedBy(user);
        request.setReason(payload == null || payload.reason() == null || payload.reason().isBlank()
                ? null : payload.reason().trim());
        request.setStatus(WithdrawalRequestStatus.PENDENTE);
        return ParticipantWithdrawalRequestResponse.from(requests.save(request), null);
    }

    @Transactional(readOnly = true)
    public ParticipantWithdrawalRequestResponse getMine(UUID studyId, String email) {
        User user = activeUser(email);
        IncludedParticipant participant = participants.findByStudyIdAndUserId(studyId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Participante não possui vínculo com este estudo"));
        ParticipantWithdrawalRequest request = requests.findByParticipantId(participant.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Solicitação de retirada não encontrada"));
        return ParticipantWithdrawalRequestResponse.from(request, null);
    }

    @Transactional(readOnly = true)
    public List<ParticipantWithdrawalRequestResponse> list(UUID studyId, Authentication actor) {
        studyAccess.requireAccess(studyId, actor);
        return requests.findByParticipantStudyIdOrderByRequestedAtDesc(studyId).stream()
                .map(r -> ParticipantWithdrawalRequestResponse.from(r, null)).toList();
    }

    @Transactional
    public ParticipantWithdrawalRequestResponse process(UUID studyId, UUID requestId,
            WithdrawalRequestDecision decision, Authentication actor) {
        studyAccess.requireAccess(studyId, actor);
        User coordinator = activeUser(actor.getName());
        ParticipantWithdrawalRequest request = requests.findByIdAndStudyIdForUpdate(requestId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Solicitação não encontrada neste estudo"));
        if (request.getStatus() != WithdrawalRequestStatus.PENDENTE)
            throw new ConflictException("Esta solicitação já foi processada");
        request.setProcessedBy(coordinator);
        request.setProcessedAt(Instant.now(clock));
        Integer cancelled = null;
        if (decision.decision() == WithdrawalRequestDecision.Decision.APROVAR) {
            var result = withdrawalService.withdraw(studyId, request.getParticipant().getId(),
                    new WithdrawalRequest(request.getReason()), actor.getName());
            cancelled = result.cancelledVisits();
            request.setStatus(WithdrawalRequestStatus.EFETIVADA);
        } else {
            request.setStatus(WithdrawalRequestStatus.REJEITADA);
        }
        return ParticipantWithdrawalRequestResponse.from(requests.save(request), cancelled);
    }

    private User activeUser(String email) {
        return users.findByEmail(email).filter(User::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));
    }
}
