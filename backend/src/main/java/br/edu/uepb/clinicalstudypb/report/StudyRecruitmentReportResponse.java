package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record StudyRecruitmentReportResponse(UUID studyId, Instant generatedAt, Recruitment recruitment,
        FollowUp followUp, List<VisitSummary> visitsByProtocol, Map<ScheduledVisitStatus, Long> visitsByStatus) {
    public record Recruitment(long candidates, long eligible, long ineligible, long pendingEligibility,
            long consented, long included, long withdrawn, long activeParticipants) { }
    public record FollowUp(long plannedVisits, long scheduledVisits, long completedVisits,
            long absentVisits, long cancelledVisits, long pendingVisits) { }
    public record VisitSummary(UUID plannedVisitId, String visitName, int visitOrder, long scheduled,
            long completed, long absent, long cancelled, long pending) { }
}
