package br.edu.uepb.clinicalstudypb.study;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record StudyResponse(
        UUID id,
        String title,
        String objective,
        Responsible responsible,
        LocalDate startDate,
        LocalDate endDate,
        Integer participantLimit,
        StudyStatus status,
        Instant createdAt) {

    public record Responsible(UUID id, String name) {
    }

    public static StudyResponse from(Study s) {
        return new StudyResponse(
                s.getId(), s.getTitle(), s.getObjective(),
                new Responsible(s.getResponsible().getId(), s.getResponsible().getName()),
                s.getStartDate(), s.getEndDate(), s.getParticipantLimit(),
                s.getStatus(), s.getCreatedAt());
    }
}
