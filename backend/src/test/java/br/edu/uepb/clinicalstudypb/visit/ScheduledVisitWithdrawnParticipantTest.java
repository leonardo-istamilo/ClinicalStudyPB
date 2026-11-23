package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** RF16: participante retirado não recebe nem mantém agendamentos. */
@ExtendWith(MockitoExtension.class)
class ScheduledVisitWithdrawnParticipantTest {

    private static final Instant FUTURE = Instant.parse("2030-01-15T14:00:00Z");
    private static final String MESSAGE =
            "O participante foi retirado do estudo e não pode ter visitas agendadas";

    @Mock StudyRepository studyRepository;
    @Mock IncludedParticipantRepository participantRepository;
    @Mock PlannedVisitRepository plannedVisitRepository;
    @Mock ScheduledVisitRepository scheduledVisitRepository;
    @InjectMocks ScheduledVisitService service;

    private final Study study = study();
    private final IncludedParticipant participant = withdrawnParticipant(study);

    @Test
    void cannotScheduleVisitForWithdrawnParticipant() {
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));

        assertThatThrownBy(() -> service.create(study.getId(),
                new ScheduledVisitRequest(participant.getId(), UUID.randomUUID(), FUTURE)))
                .isInstanceOf(BusinessException.class)
                .hasMessage(MESSAGE);

        verifyNoInteractions(plannedVisitRepository);
        verify(scheduledVisitRepository, never()).save(any());
    }

    @Test
    void cannotRescheduleVisitToWithdrawnParticipant() {
        IncludedParticipant active = new IncludedParticipant();
        active.setId(UUID.randomUUID());
        active.setStudy(study);
        PlannedVisit planned = new PlannedVisit();
        planned.setId(UUID.randomUUID());
        planned.setStudy(study);
        ScheduledVisit item = new ScheduledVisit();
        item.setId(UUID.randomUUID());
        item.setStudy(study);
        item.setIncludedParticipant(active);
        item.setPlannedVisit(planned);
        item.setScheduledAt(FUTURE);
        item.setStatus(ScheduledVisitStatus.AGENDADA);
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(item.getId(), study.getId()))
                .thenReturn(Optional.of(item));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));

        assertThatThrownBy(() -> service.update(study.getId(), item.getId(),
                new ScheduledVisitRequest(participant.getId(), planned.getId(), FUTURE)))
                .isInstanceOf(BusinessException.class)
                .hasMessage(MESSAGE);

        verifyNoInteractions(plannedVisitRepository);
        verify(scheduledVisitRepository, never()).save(any());
    }

    private static Study study() {
        Study s = new Study();
        s.setId(UUID.randomUUID());
        return s;
    }

    private static IncludedParticipant withdrawnParticipant(Study study) {
        IncludedParticipant p = new IncludedParticipant();
        p.setId(UUID.randomUUID());
        p.setStudy(study);
        p.setWithdrawnAt(Instant.parse("2026-11-10T10:00:00Z"));
        return p;
    }
}
