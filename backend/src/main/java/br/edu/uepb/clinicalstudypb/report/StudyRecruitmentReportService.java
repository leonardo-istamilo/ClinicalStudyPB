package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.candidate.*;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import br.edu.uepb.clinicalstudypb.visit.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.Authentication;
import java.time.Clock;
import java.time.Instant;
import java.util.*;

@Service
public class StudyRecruitmentReportService {
    private final StudyRepository studies;
    private final CandidateRepository candidates;
    private final CandidateEvaluationRepository evaluations;
    private final CandidateConsentRepository consents;
    private final IncludedParticipantRepository participants;
    private final PlannedVisitRepository plannedVisits;
    private final ScheduledVisitRepository scheduledVisits;
    private final StudyAccessService access;
    private final Clock clock;

    public StudyRecruitmentReportService(StudyRepository studies, CandidateRepository candidates,
            CandidateEvaluationRepository evaluations, CandidateConsentRepository consents,
            IncludedParticipantRepository participants, PlannedVisitRepository plannedVisits,
            ScheduledVisitRepository scheduledVisits, StudyAccessService access, Clock clock) {
        this.studies = studies; this.candidates = candidates; this.evaluations = evaluations;
        this.consents = consents; this.participants = participants; this.plannedVisits = plannedVisits;
        this.scheduledVisits = scheduledVisits; this.access = access; this.clock = clock;
    }

    @Transactional(readOnly = true)
    public StudyRecruitmentReportResponse generate(UUID studyId, Authentication actor) {
        access.requireAccess(studyId, actor);
        if (!studies.existsById(studyId)) throw new ResourceNotFoundException("Estudo não encontrado");
        List<Candidate> studyCandidates = candidates.findByStudyIdOrderByCodeAsc(studyId);
        List<CandidateEvaluation> latestEvaluations = studyCandidates.stream()
                .map(c -> evaluations.findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(c.getId()).orElse(null))
                .filter(Objects::nonNull).toList();
        long eligible = latestEvaluations.stream().filter(e -> e.getResult() == EligibilityResult.ELEGIVEL).count();
        long ineligible = latestEvaluations.stream().filter(e -> e.getResult() == EligibilityResult.INELEGIVEL).count();
        long pending = studyCandidates.size() - eligible - ineligible;
        long consented = studyCandidates.stream().filter(c -> consents.existsByCandidateIdAndDecision(c.getId(), ConsentDecision.ACEITO)).count();

        List<IncludedParticipant> included = participants.findByStudyIdOrderByIncludedAtAscIdAsc(studyId);
        long withdrawn = included.stream().filter(IncludedParticipant::isWithdrawn).count();
        List<ScheduledVisit> visits = scheduledVisits.findByStudyIdOrderByScheduledAtAscIdAsc(studyId);
        Map<ScheduledVisitStatus, Long> statusCounts = new EnumMap<>(ScheduledVisitStatus.class);
        for (ScheduledVisitStatus status : ScheduledVisitStatus.values())
            statusCounts.put(status, visits.stream().filter(v -> v.getStatus() == status).count());

        var protocolVisits = plannedVisits.findByStudyIdOrderByVisitOrderAsc(studyId);
        List<StudyRecruitmentReportResponse.VisitSummary> byProtocol = protocolVisits.stream().map(p -> {
                    List<ScheduledVisit> matching = visits.stream().filter(v -> v.getPlannedVisit().getId().equals(p.getId())).toList();
                    return new StudyRecruitmentReportResponse.VisitSummary(p.getId(), p.getName(), p.getVisitOrder(),
                            matching.size(), count(matching, ScheduledVisitStatus.REALIZADA),
                            count(matching, ScheduledVisitStatus.AUSENTE), count(matching, ScheduledVisitStatus.CANCELADA),
                            count(matching, ScheduledVisitStatus.AGENDADA));
                }).toList();

        var recruitment = new StudyRecruitmentReportResponse.Recruitment(studyCandidates.size(), eligible, ineligible,
                pending, consented, included.size(), withdrawn, included.size() - withdrawn);
        var followUp = new StudyRecruitmentReportResponse.FollowUp(protocolVisits.size(),
                visits.size(), statusCounts.get(ScheduledVisitStatus.REALIZADA), statusCounts.get(ScheduledVisitStatus.AUSENTE),
                statusCounts.get(ScheduledVisitStatus.CANCELADA), statusCounts.get(ScheduledVisitStatus.AGENDADA));
        return new StudyRecruitmentReportResponse(studyId, Instant.now(clock), recruitment, followUp, byProtocol, statusCounts);
    }

    private long count(List<ScheduledVisit> visits, ScheduledVisitStatus status) {
        return visits.stream().filter(v -> v.getStatus() == status).count();
    }
}
