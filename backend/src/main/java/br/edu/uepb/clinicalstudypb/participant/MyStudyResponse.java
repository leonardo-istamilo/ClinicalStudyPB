package br.edu.uepb.clinicalstudypb.participant;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Estudo do participante autenticado (RF17). Traz só dados de apresentação do estudo: não expõe
 * responsável, limite de vagas nem outros participantes.
 */
public record MyStudyResponse(
        UUID participantId,
        UUID studyId,
        String title,
        String objective,
        StudyStatus studyStatus,
        LocalDate startDate,
        LocalDate endDate,
        Instant includedAt,
        boolean withdrawn,
        Instant withdrawnAt) {

    static MyStudyResponse from(IncludedParticipant participant) {
        Study study = participant.getStudy();
        return new MyStudyResponse(participant.getId(), study.getId(), study.getTitle(), study.getObjective(),
                study.getStatus(), study.getStartDate(), study.getEndDate(), participant.getIncludedAt(),
                participant.isWithdrawn(), participant.getWithdrawnAt());
    }
}
