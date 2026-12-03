package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(description = "Registro de confirmação de presença da visita (RF19).")
public record VisitConfirmationResponse(
        UUID id,
        UUID scheduledVisitId,
        UUID studyId,
        UUID participantId,
        String note,
        Instant confirmedAt,
        UUID confirmedById) {

    public static VisitConfirmationResponse from(VisitConfirmation confirmation) {
        ScheduledVisit visit = confirmation.getScheduledVisit();
        return new VisitConfirmationResponse(
                confirmation.getId(),
                visit.getId(),
                visit.getStudy().getId(),
                visit.getIncludedParticipant().getId(),
                confirmation.getNote(),
                confirmation.getConfirmedAt(),
                confirmation.getConfirmedBy().getId());
    }
}
