package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScheduledVisitServiceTest {
    @Mock StudyRepository studyRepository;
    @Mock IncludedParticipantRepository participantRepository;
    @Mock PlannedVisitRepository plannedVisitRepository;
    @Mock ScheduledVisitRepository scheduledVisitRepository;
    ScheduledVisitService service;

    @BeforeEach void setUp() {
        service = new ScheduledVisitService(studyRepository, participantRepository,
                plannedVisitRepository, scheduledVisitRepository);
    }

    @Test void createsAppointmentWhenParticipantVisitAndDateAreValid() {
        UUID studyId = UUID.randomUUID();
        Study study = new Study();
        study.setId(studyId); study.setStartDate(LocalDate.of(2026, 1, 1));
        study.setEndDate(LocalDate.of(2027, 1, 1));
        IncludedParticipant participant = new IncludedParticipant();
        participant.setId(UUID.randomUUID()); participant.setStudy(study);
        PlannedVisit planned = new PlannedVisit();
        planned.setId(UUID.randomUUID()); planned.setStudy(study); planned.setRelativeDay(10);
        planned.setWindowBeforeDays(2); planned.setWindowAfterDays(2);
        ScheduledVisit saved = new ScheduledVisit();
        saved.setId(UUID.randomUUID()); saved.setStudy(study); saved.setIncludedParticipant(participant);
        saved.setPlannedVisit(planned); saved.setScheduledAt(Instant.parse("2026-01-11T10:00:00Z"));
        saved.setStatus(ScheduledVisitStatus.AGENDADA);
        when(studyRepository.findById(studyId)).thenReturn(Optional.of(study));
        when(participantRepository.findByIdAndStudyId(participant.getId(), studyId)).thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(planned.getId(), studyId)).thenReturn(Optional.of(planned));
        when(scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitId(participant.getId(), planned.getId()))
                .thenReturn(false);
        when(scheduledVisitRepository.save(any(ScheduledVisit.class))).thenReturn(saved);
        ScheduledVisitResponse result = service.create(studyId,
                new ScheduledVisitRequest(participant.getId(), planned.getId(), saved.getScheduledAt()));
        assertEquals(ScheduledVisitStatus.AGENDADA, result.status());
        verify(scheduledVisitRepository).save(any(ScheduledVisit.class));
    }

    @Test void rejectsDateOutsidePlannedWindow() {
        UUID studyId = UUID.randomUUID();
        Study study = new Study(); study.setId(studyId);
        study.setStartDate(LocalDate.of(2026, 1, 1)); study.setEndDate(LocalDate.of(2027, 1, 1));
        IncludedParticipant participant = new IncludedParticipant(); participant.setId(UUID.randomUUID());
        PlannedVisit planned = new PlannedVisit(); planned.setId(UUID.randomUUID());
        planned.setRelativeDay(10); planned.setWindowBeforeDays(1); planned.setWindowAfterDays(1);
        when(studyRepository.findById(studyId)).thenReturn(Optional.of(study));
        when(participantRepository.findByIdAndStudyId(participant.getId(), studyId)).thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(planned.getId(), studyId)).thenReturn(Optional.of(planned));
        assertThrows(BusinessException.class, () -> service.create(studyId,
                new ScheduledVisitRequest(participant.getId(), planned.getId(),
                        Instant.parse("2026-01-20T10:00:00Z"))));
        verify(scheduledVisitRepository, never()).save(any());
    }
}
