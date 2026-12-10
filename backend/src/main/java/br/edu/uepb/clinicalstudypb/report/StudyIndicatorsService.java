package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.candidate.CandidateRepository;
import br.edu.uepb.clinicalstudypb.candidate.CandidateStatus;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.Instant;
import java.util.EnumMap;
import java.util.Map;
import java.util.UUID;

@Service
public class StudyIndicatorsService {

    private final StudyRepository studyRepository;
    private final CandidateRepository candidateRepository;
    private final IncludedParticipantRepository participantRepository;
    private final ScheduledVisitRepository visitRepository;
    private final StudyAccessService studyAccessService;
    private final Clock clock;

    public StudyIndicatorsService(StudyRepository studyRepository,
            CandidateRepository candidateRepository,
            IncludedParticipantRepository participantRepository,
            ScheduledVisitRepository visitRepository,
            StudyAccessService studyAccessService,
            Clock clock) {
        this.studyRepository = studyRepository;
        this.candidateRepository = candidateRepository;
        this.participantRepository = participantRepository;
        this.visitRepository = visitRepository;
        this.studyAccessService = studyAccessService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public StudyIndicatorsResponse getIndicators(UUID studyId, Authentication actor) {
        studyAccessService.requireAccess(studyId, actor);
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));

        Map<CandidateStatus, Long> candidatesByStatus = new EnumMap<>(CandidateStatus.class);
        for (CandidateStatus status : CandidateStatus.values()) {
            candidatesByStatus.put(status, 0L);
        }
        long totalCandidates = 0L;
        for (CandidateRepository.CandidateStatusCount row : candidateRepository.countByStudyIdGroupByStatus(studyId)) {
            candidatesByStatus.put(row.getStatus(), row.getTotal());
            totalCandidates += row.getTotal();
        }

        var participation = participantRepository.countParticipationByStudyId(studyId);
        long totalIncluded = participation.getTotal();
        long withdrawnParticipants = participation.getWithdrawn();
        long activeParticipants = totalIncluded - withdrawnParticipants;
        int limit = study.getParticipantLimit() == null ? 0 : study.getParticipantLimit();
        long remainingSlots = Math.max(0L, limit - totalIncluded);
        double occupancyRate = limit > 0 ? round((totalIncluded * 100.0) / limit) : 0.0;

        Map<ScheduledVisitStatus, Long> visitsByStatus = new EnumMap<>(ScheduledVisitStatus.class);
        for (ScheduledVisitStatus status : ScheduledVisitStatus.values()) {
            visitsByStatus.put(status, 0L);
        }
        long totalVisits = 0L;
        for (ScheduledVisitRepository.VisitStatusCount row : visitRepository.countByStudyIdGroupByStatus(studyId)) {
            visitsByStatus.put(row.getStatus(), row.getTotal());
            totalVisits += row.getTotal();
        }

        long scheduled = visitsByStatus.get(ScheduledVisitStatus.AGENDADA);
        long completed = visitsByStatus.get(ScheduledVisitStatus.REALIZADA);
        long absent = visitsByStatus.get(ScheduledVisitStatus.AUSENTE);
        long cancelled = visitsByStatus.get(ScheduledVisitStatus.CANCELADA);
        long concluded = completed + absent;
        double attendanceRate = concluded > 0 ? round((completed * 100.0) / concluded) : 0.0;

        return new StudyIndicatorsResponse(
                studyId,
                Instant.now(clock),
                new StudyIndicatorsResponse.CandidateIndicators(totalCandidates, Map.copyOf(candidatesByStatus)),
                new StudyIndicatorsResponse.ParticipantIndicators(
                        limit, totalIncluded, activeParticipants, withdrawnParticipants, remainingSlots, occupancyRate),
                new StudyIndicatorsResponse.VisitIndicators(
                        totalVisits, scheduled, completed, absent, cancelled, attendanceRate, Map.copyOf(visitsByStatus)));
    }

    private double round(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}
