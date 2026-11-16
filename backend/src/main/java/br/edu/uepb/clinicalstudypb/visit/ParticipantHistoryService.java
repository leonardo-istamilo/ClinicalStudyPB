package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class ParticipantHistoryService {
    private final IncludedParticipantRepository participantRepository;
    private final ScheduledVisitRepository scheduledVisitRepository;
    private final VisitEvaluationResultRepository resultRepository;

    public ParticipantHistoryService(IncludedParticipantRepository participantRepository,
            ScheduledVisitRepository scheduledVisitRepository, VisitEvaluationResultRepository resultRepository) {
        this.participantRepository = participantRepository;
        this.scheduledVisitRepository = scheduledVisitRepository;
        this.resultRepository = resultRepository;
    }

    @Transactional(readOnly = true)
    public ParticipantHistoryResponse getHistory(UUID studyId, UUID participantId) {
        if (!participantRepository.existsByIdAndStudyId(participantId, studyId))
            throw new ResourceNotFoundException("Participante não incluído neste estudo");
        List<ParticipantHistoryResponse.VisitEntry> visits = scheduledVisitRepository
                .findByIncludedParticipantIdAndStudyIdOrderByScheduledAtAscIdAsc(participantId, studyId).stream()
                .map(visit -> new ParticipantHistoryResponse.VisitEntry(
                        visit.getId(), visit.getPlannedVisit().getId(), visit.getPlannedVisit().getName(),
                        visit.getScheduledAt(), visit.getStatus(),
                        resultRepository.findByScheduledVisitIdOrderByRecordedAtDescIdDesc(visit.getId()).stream()
                                .map(VisitEvaluationResultResponse::from).toList()))
                .toList();
        return new ParticipantHistoryResponse(participantId, studyId, visits);
    }
}
