package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.user.*;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScheduledVisitStatusServiceTest {
    @Mock ScheduledVisitRepository visitRepository;
    @Mock VisitStatusHistoryRepository historyRepository;
    @Mock UserRepository userRepository;
    ScheduledVisitStatusService service;

    @BeforeEach void setUp() {
        service = new ScheduledVisitStatusService(visitRepository, historyRepository, userRepository);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("researcher@test.local", null));
    }
    @AfterEach void clear() { SecurityContextHolder.clearContext(); }

    @Test void registersAllowedTransition() {
        UUID studyId = UUID.randomUUID(), visitId = UUID.randomUUID();
        ScheduledVisit visit = new ScheduledVisit(); visit.setId(visitId);
        br.edu.uepb.clinicalstudypb.study.Study study = new br.edu.uepb.clinicalstudypb.study.Study();
        study.setId(studyId);
        visit.setStudy(study);
        br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant participant =
                new br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant();
        participant.setId(UUID.randomUUID());
        visit.setIncludedParticipant(participant);
        PlannedVisit planned = new PlannedVisit();
        planned.setId(UUID.randomUUID());
        planned.setName("Visita inicial");
        visit.setPlannedVisit(planned);
        visit.setScheduledAt(java.time.Instant.parse("2026-11-10T10:00:00Z"));
        visit.setStatus(ScheduledVisitStatus.AGENDADA);
        User actor = new User(); actor.setId(UUID.randomUUID()); actor.setName("Pesquisador");
        when(visitRepository.findByIdAndStudyId(visitId, studyId)).thenReturn(Optional.of(visit));
        when(userRepository.findByEmail("researcher@test.local")).thenReturn(Optional.of(actor));
        when(visitRepository.save(visit)).thenReturn(visit);
        ScheduledVisitResponse response = service.change(studyId, visitId,
                new ScheduledVisitStatusRequest(ScheduledVisitStatus.REALIZADA));
        assertEquals(ScheduledVisitStatus.REALIZADA, response.status());
        verify(historyRepository).save(argThat(h -> h.getPreviousStatus() == ScheduledVisitStatus.AGENDADA
                && h.getNewStatus() == ScheduledVisitStatus.REALIZADA && h.getChangedBy() == actor));
    }

    @Test void rejectsTransitionFromTerminalState() {
        UUID studyId = UUID.randomUUID(), visitId = UUID.randomUUID();
        ScheduledVisit visit = new ScheduledVisit(); visit.setId(visitId);
        visit.setStatus(ScheduledVisitStatus.CANCELADA);
        when(visitRepository.findByIdAndStudyId(visitId, studyId)).thenReturn(Optional.of(visit));
        assertThrows(BusinessException.class, () -> service.change(studyId, visitId,
                new ScheduledVisitStatusRequest(ScheduledVisitStatus.REALIZADA)));
        verifyNoInteractions(historyRepository, userRepository);
    }
}
