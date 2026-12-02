package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.candidate.CandidateStatus;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Schema(description = "Indicadores agregados de acompanhamento do estudo (RF21).")
public record StudyIndicatorsResponse(
        UUID studyId,
        Instant generatedAt,
        CandidateIndicators candidates,
        ParticipantIndicators participants,
        VisitIndicators visits) {

    public record CandidateIndicators(
            long total,
            Map<CandidateStatus, Long> byStatus) {
    }

    public record ParticipantIndicators(
            int limit,
            long totalIncluded,
            long active,
            long withdrawn,
            long remainingSlots,
            double occupancyRate) {
    }

    public record VisitIndicators(
            long total,
            long scheduled,
            long completed,
            long absent,
            long cancelled,
            double attendanceRate,
            Map<ScheduledVisitStatus, Long> byStatus) {
    }
}
