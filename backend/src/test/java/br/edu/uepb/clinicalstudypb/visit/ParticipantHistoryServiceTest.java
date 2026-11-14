package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ParticipantHistoryServiceTest {
    @Mock IncludedParticipantRepository participantRepository;
    @Mock ScheduledVisitRepository scheduledVisitRepository;
    @Mock VisitEvaluationResultRepository resultRepository;
    ParticipantHistoryService service;

    @BeforeEach void setUp() {
        service = new ParticipantHistoryService(participantRepository, scheduledVisitRepository, resultRepository);
    }

    @Test void rejectsParticipantOutsideStudy() {
        UUID studyId = UUID.randomUUID(), participantId = UUID.randomUUID();
        when(participantRepository.existsByIdAndStudyId(participantId, studyId)).thenReturn(false);
        assertThrows(ResourceNotFoundException.class, () -> service.getHistory(studyId, participantId));
        verifyNoInteractions(scheduledVisitRepository, resultRepository);
    }
}
