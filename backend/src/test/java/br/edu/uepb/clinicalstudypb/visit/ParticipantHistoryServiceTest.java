package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** RF15: histórico consolidado de visitas, situações e resultados do participante. */
@ExtendWith(MockitoExtension.class)
class ParticipantHistoryServiceTest {

    @Mock IncludedParticipantRepository participantRepository;
    @Mock ScheduledVisitRepository scheduledVisitRepository;
    @Mock VisitEvaluationResultRepository resultRepository;
    @InjectMocks ParticipantHistoryService service;

    private final UUID studyId = UUID.randomUUID();
    private final UUID participantId = UUID.randomUUID();

    @Test
    void consolidatesVisitsStatusesAndResultsInRepositoryOrder() {
        PlannedVisit initial = plannedVisit("Visita inicial");
        PlannedVisit followUp = plannedVisit("Visita de seguimento");
        ScheduledVisit first = scheduled(initial, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        ScheduledVisit second = scheduled(followUp, ScheduledVisitStatus.AGENDADA, "2030-02-10T10:00:00Z");
        VisitActivity pressure = activity(initial, "Aferir pressão");
        VisitEvaluationResult newer = result(first, pressure, "Mais recente", "2030-01-10T12:00:00Z");
        VisitEvaluationResult older = result(first, pressure, "Mais antigo", "2030-01-10T11:00:00Z");
        when(participantRepository.existsByIdAndStudyId(participantId, studyId)).thenReturn(true);
        when(scheduledVisitRepository.findByIncludedParticipantIdAndStudyIdOrderByScheduledAtAscIdAsc(
                participantId, studyId)).thenReturn(List.of(first, second));
        when(resultRepository.findByScheduledVisitIdOrderByRecordedAtDescIdDesc(first.getId()))
                .thenReturn(List.of(newer, older));
        when(resultRepository.findByScheduledVisitIdOrderByRecordedAtDescIdDesc(second.getId()))
                .thenReturn(List.of());

        ParticipantHistoryResponse history = service.getHistory(studyId, participantId);

        assertThat(history.participantId()).isEqualTo(participantId);
        assertThat(history.studyId()).isEqualTo(studyId);
        assertThat(history.visits()).extracting(ParticipantHistoryResponse.VisitEntry::plannedVisitName)
                .containsExactly("Visita inicial", "Visita de seguimento");
        assertThat(history.visits()).extracting(ParticipantHistoryResponse.VisitEntry::status)
                .containsExactly(ScheduledVisitStatus.REALIZADA, ScheduledVisitStatus.AGENDADA);
        ParticipantHistoryResponse.VisitEntry realized = history.visits().get(0);
        assertThat(realized.scheduledVisitId()).isEqualTo(first.getId());
        assertThat(realized.plannedVisitId()).isEqualTo(initial.getId());
        assertThat(realized.scheduledAt()).isEqualTo(Instant.parse("2030-01-10T10:00:00Z"));
        assertThat(realized.results()).extracting(VisitEvaluationResultResponse::resultValue)
                .containsExactly("Mais recente", "Mais antigo");
        assertThat(realized.results().get(0).activityName()).isEqualTo("Aferir pressão");
        assertThat(history.visits().get(1).results()).isEmpty();
    }

    @Test
    void participantWithoutVisitsHasEmptyHistory() {
        when(participantRepository.existsByIdAndStudyId(participantId, studyId)).thenReturn(true);
        when(scheduledVisitRepository.findByIncludedParticipantIdAndStudyIdOrderByScheduledAtAscIdAsc(
                participantId, studyId)).thenReturn(List.of());

        ParticipantHistoryResponse history = service.getHistory(studyId, participantId);

        assertThat(history.visits()).isEmpty();
        verifyNoInteractions(resultRepository);
    }

    @Test
    void rejectsParticipantOutsideTheStudy() {
        when(participantRepository.existsByIdAndStudyId(participantId, studyId)).thenReturn(false);

        assertThatThrownBy(() -> service.getHistory(studyId, participantId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Participante não incluído neste estudo");

        verifyNoInteractions(scheduledVisitRepository, resultRepository);
    }

    // ---------- fixtures ----------

    private PlannedVisit plannedVisit(String name) {
        Study study = new Study();
        study.setId(studyId);
        PlannedVisit visit = new PlannedVisit();
        visit.setId(UUID.randomUUID());
        visit.setStudy(study);
        visit.setName(name);
        return visit;
    }

    private VisitActivity activity(PlannedVisit plannedVisit, String name) {
        VisitActivity activity = new VisitActivity();
        activity.setId(UUID.randomUUID());
        activity.setPlannedVisit(plannedVisit);
        activity.setName(name);
        activity.setActivityOrder(1);
        return activity;
    }

    private ScheduledVisit scheduled(PlannedVisit plannedVisit, ScheduledVisitStatus status, String at) {
        ScheduledVisit scheduled = new ScheduledVisit();
        scheduled.setId(UUID.randomUUID());
        scheduled.setStudy(plannedVisit.getStudy());
        scheduled.setPlannedVisit(plannedVisit);
        scheduled.setScheduledAt(Instant.parse(at));
        scheduled.setStatus(status);
        return scheduled;
    }

    private VisitEvaluationResult result(ScheduledVisit scheduled, VisitActivity activity, String value, String at) {
        VisitEvaluationResult result = new VisitEvaluationResult();
        result.setId(UUID.randomUUID());
        result.setScheduledVisit(scheduled);
        result.setVisitActivity(activity);
        result.setPlannedVisit(scheduled.getPlannedVisit());
        result.setResultValue(value);
        result.setRecordedAt(Instant.parse(at));
        return result;
    }
}
