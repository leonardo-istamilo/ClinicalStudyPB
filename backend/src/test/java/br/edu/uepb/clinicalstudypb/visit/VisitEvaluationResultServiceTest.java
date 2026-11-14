package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VisitEvaluationResultServiceTest {
    @Mock ScheduledVisitRepository scheduledVisitRepository;
    @Mock VisitActivityRepository activityRepository;
    @Mock VisitEvaluationResultRepository resultRepository;
    VisitEvaluationResultService service;

    @BeforeEach void setUp() {
        service = new VisitEvaluationResultService(scheduledVisitRepository, activityRepository, resultRepository);
    }

    @Test void rejectsResultWhenVisitIsNotCompleted() {
        UUID studyId = UUID.randomUUID(), scheduleId = UUID.randomUUID();
        ScheduledVisit visit = new ScheduledVisit(); visit.setStatus(ScheduledVisitStatus.AGENDADA);
        when(scheduledVisitRepository.findByIdAndStudyId(scheduleId, studyId)).thenReturn(Optional.of(visit));
        assertThrows(BusinessException.class, () -> service.create(studyId, scheduleId,
                new VisitEvaluationResultRequest(UUID.randomUUID(), "Resultado fictício", null)));
        verifyNoInteractions(activityRepository, resultRepository);
    }
}
