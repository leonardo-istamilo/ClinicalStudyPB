package br.edu.uepb.clinicalstudypb.participant;

import br.edu.uepb.clinicalstudypb.visit.ScheduledVisit;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;

import java.time.Instant;
import java.util.UUID;

/** Visita agendada do participante autenticado (RF18). */
public record MyVisitResponse(
        UUID scheduledVisitId,
        UUID studyId,
        String studyTitle,
        UUID plannedVisitId,
        String plannedVisitName,
        Instant scheduledAt,
        ScheduledVisitStatus status) {

    static MyVisitResponse from(ScheduledVisit visit) {
        return new MyVisitResponse(visit.getId(), visit.getStudy().getId(), visit.getStudy().getTitle(),
                visit.getPlannedVisit().getId(), visit.getPlannedVisit().getName(),
                visit.getScheduledAt(), visit.getStatus());
    }
}
