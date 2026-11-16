package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** RF14: resultados fictícios das atividades de visitas realizadas. */
@ExtendWith(MockitoExtension.class)
class VisitEvaluationResultServiceTest {

    @Mock ScheduledVisitRepository scheduledVisitRepository;
    @Mock VisitActivityRepository activityRepository;
    @Mock VisitEvaluationResultRepository resultRepository;
    @InjectMocks VisitEvaluationResultService service;

    private Study study;
    private PlannedVisit plannedVisit;
    private VisitActivity activity;

    private void setUpProtocol() {
        study = new Study();
        study.setId(UUID.randomUUID());
        plannedVisit = new PlannedVisit();
        plannedVisit.setId(UUID.randomUUID());
        plannedVisit.setStudy(study);
        plannedVisit.setName("Visita inicial");
        plannedVisit.setVisitOrder(1);
        activity = new VisitActivity();
        activity.setId(UUID.randomUUID());
        activity.setStudy(study);
        activity.setPlannedVisit(plannedVisit);
        activity.setName("Aferir pressão");
        activity.setActivityOrder(2);
    }

    private ScheduledVisit scheduled(ScheduledVisitStatus status) {
        ScheduledVisit scheduled = new ScheduledVisit();
        scheduled.setId(UUID.randomUUID());
        scheduled.setStudy(study);
        scheduled.setPlannedVisit(plannedVisit);
        scheduled.setScheduledAt(Instant.parse("2030-01-15T14:00:00Z"));
        scheduled.setStatus(status);
        return scheduled;
    }

    private void stubFindsActivityOfRealizedVisit(ScheduledVisit scheduled) {
        when(scheduledVisitRepository.findByIdAndStudyId(scheduled.getId(), study.getId()))
                .thenReturn(Optional.of(scheduled));
        when(activityRepository.findByIdAndStudyIdAndPlannedVisitId(
                activity.getId(), study.getId(), plannedVisit.getId())).thenReturn(Optional.of(activity));
    }

    private void stubSave() {
        when(resultRepository.save(any(VisitEvaluationResult.class))).thenAnswer(invocation -> {
            VisitEvaluationResult saved = invocation.getArgument(0);
            saved.setId(UUID.randomUUID());
            saved.onCreate();
            return saved;
        });
    }

    @Test
    void registersTrimmedResultLinkedToTheScheduledVisitAndItsActivity() {
        setUpProtocol();
        ScheduledVisit scheduled = scheduled(ScheduledVisitStatus.REALIZADA);
        stubFindsActivityOfRealizedVisit(scheduled);
        when(resultRepository.existsByScheduledVisitIdAndVisitActivityId(scheduled.getId(), activity.getId()))
                .thenReturn(false);
        stubSave();

        VisitEvaluationResultResponse response = service.create(study.getId(), scheduled.getId(),
                new VisitEvaluationResultRequest(activity.getId(), "  120/80 (fictício)  ", "  sem intercorrências  "));

        ArgumentCaptor<VisitEvaluationResult> captor = ArgumentCaptor.forClass(VisitEvaluationResult.class);
        verify(resultRepository).save(captor.capture());
        assertThat(captor.getValue().getScheduledVisit()).isSameAs(scheduled);
        assertThat(captor.getValue().getVisitActivity()).isSameAs(activity);
        assertThat(captor.getValue().getPlannedVisit()).isSameAs(plannedVisit);
        assertThat(captor.getValue().getResultValue()).isEqualTo("120/80 (fictício)");
        assertThat(captor.getValue().getNotes()).isEqualTo("sem intercorrências");
        assertThat(response.id()).isNotNull();
        assertThat(response.scheduledVisitId()).isEqualTo(scheduled.getId());
        assertThat(response.plannedVisitId()).isEqualTo(plannedVisit.getId());
        assertThat(response.visitActivityId()).isEqualTo(activity.getId());
        assertThat(response.activityName()).isEqualTo("Aferir pressão");
        assertThat(response.resultValue()).isEqualTo("120/80 (fictício)");
        assertThat(response.notes()).isEqualTo("sem intercorrências");
        assertThat(response.recordedAt()).isNotNull();
    }

    @Test
    void blankNotesAreStoredAsNull() {
        setUpProtocol();
        ScheduledVisit scheduled = scheduled(ScheduledVisitStatus.REALIZADA);
        stubFindsActivityOfRealizedVisit(scheduled);
        stubSave();

        service.create(study.getId(), scheduled.getId(),
                new VisitEvaluationResultRequest(activity.getId(), "Normal (fictício)", "   "));

        ArgumentCaptor<VisitEvaluationResult> captor = ArgumentCaptor.forClass(VisitEvaluationResult.class);
        verify(resultRepository).save(captor.capture());
        assertThat(captor.getValue().getNotes()).isNull();
    }

    @Test
    void missingNotesAreStoredAsNullAndReturnedAsEmptyText() {
        setUpProtocol();
        ScheduledVisit scheduled = scheduled(ScheduledVisitStatus.REALIZADA);
        stubFindsActivityOfRealizedVisit(scheduled);
        stubSave();

        VisitEvaluationResultResponse response = service.create(study.getId(), scheduled.getId(),
                new VisitEvaluationResultRequest(activity.getId(), "Normal (fictício)", null));

        ArgumentCaptor<VisitEvaluationResult> captor = ArgumentCaptor.forClass(VisitEvaluationResult.class);
        verify(resultRepository).save(captor.capture());
        assertThat(captor.getValue().getNotes()).isNull();
        assertThat(response.notes()).isEmpty();
    }

    @ParameterizedTest
    @EnumSource(value = ScheduledVisitStatus.class, names = {"AGENDADA", "AUSENTE", "CANCELADA"})
    void rejectsResultWhenVisitWasNotCarriedOut(ScheduledVisitStatus status) {
        setUpProtocol();
        ScheduledVisit scheduled = scheduled(status);
        when(scheduledVisitRepository.findByIdAndStudyId(scheduled.getId(), study.getId()))
                .thenReturn(Optional.of(scheduled));

        assertThatThrownBy(() -> service.create(study.getId(), scheduled.getId(),
                new VisitEvaluationResultRequest(activity.getId(), "Normal (fictício)", null)))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("REALIZADA");

        verifyNoInteractions(activityRepository, resultRepository);
    }

    @Test
    void rejectsActivityThatDoesNotBelongToTheScheduledVisit() {
        setUpProtocol();
        ScheduledVisit scheduled = scheduled(ScheduledVisitStatus.REALIZADA);
        UUID otherActivityId = UUID.randomUUID();
        when(scheduledVisitRepository.findByIdAndStudyId(scheduled.getId(), study.getId()))
                .thenReturn(Optional.of(scheduled));
        when(activityRepository.findByIdAndStudyIdAndPlannedVisitId(
                otherActivityId, study.getId(), plannedVisit.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.create(study.getId(), scheduled.getId(),
                new VisitEvaluationResultRequest(otherActivityId, "Normal (fictício)", null)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Atividade não pertence à visita prevista do agendamento");

        verify(resultRepository, never()).save(any());
    }

    @Test
    void rejectsSecondResultForTheSameActivityInTheSameSchedule() {
        setUpProtocol();
        ScheduledVisit scheduled = scheduled(ScheduledVisitStatus.REALIZADA);
        stubFindsActivityOfRealizedVisit(scheduled);
        when(resultRepository.existsByScheduledVisitIdAndVisitActivityId(scheduled.getId(), activity.getId()))
                .thenReturn(true);

        assertThatThrownBy(() -> service.create(study.getId(), scheduled.getId(),
                new VisitEvaluationResultRequest(activity.getId(), "Normal (fictício)", null)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Já existe resultado registrado para esta atividade neste agendamento");

        verify(resultRepository, never()).save(any());
    }

    @Test
    void rejectsResultForScheduleOfAnotherStudy() {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(scheduledVisitRepository.findByIdAndStudyId(scheduledVisitId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.create(studyId, scheduledVisitId,
                new VisitEvaluationResultRequest(UUID.randomUUID(), "Normal (fictício)", null)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Agendamento não encontrado");

        verifyNoInteractions(activityRepository, resultRepository);
    }

    @Test
    void listsResultsOfTheScheduleInRepositoryOrder() {
        setUpProtocol();
        ScheduledVisit scheduled = scheduled(ScheduledVisitStatus.REALIZADA);
        VisitEvaluationResult newer = result(scheduled, "Mais recente", Instant.parse("2030-01-15T16:00:00Z"));
        VisitEvaluationResult older = result(scheduled, "Mais antigo", Instant.parse("2030-01-15T15:00:00Z"));
        when(scheduledVisitRepository.existsByIdAndStudyId(scheduled.getId(), study.getId())).thenReturn(true);
        when(resultRepository.findByScheduledVisitIdOrderByRecordedAtDescIdDesc(scheduled.getId()))
                .thenReturn(List.of(newer, older));

        List<VisitEvaluationResultResponse> result = service.list(study.getId(), scheduled.getId());

        assertThat(result).extracting(VisitEvaluationResultResponse::resultValue)
                .containsExactly("Mais recente", "Mais antigo");
        assertThat(result).allSatisfy(item -> {
            assertThat(item.scheduledVisitId()).isEqualTo(scheduled.getId());
            assertThat(item.activityName()).isEqualTo("Aferir pressão");
        });
    }

    @Test
    void listReturnsEmptyListWhenThereAreNoResults() {
        setUpProtocol();
        UUID scheduledVisitId = UUID.randomUUID();
        when(scheduledVisitRepository.existsByIdAndStudyId(scheduledVisitId, study.getId())).thenReturn(true);
        when(resultRepository.findByScheduledVisitIdOrderByRecordedAtDescIdDesc(scheduledVisitId))
                .thenReturn(List.of());

        assertThat(service.list(study.getId(), scheduledVisitId)).isEmpty();
    }

    @Test
    void listRejectsScheduleOfAnotherStudy() {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(scheduledVisitRepository.existsByIdAndStudyId(scheduledVisitId, studyId)).thenReturn(false);

        assertThatThrownBy(() -> service.list(studyId, scheduledVisitId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Agendamento não encontrado");

        verifyNoInteractions(resultRepository);
    }

    private VisitEvaluationResult result(ScheduledVisit scheduled, String value, Instant recordedAt) {
        VisitEvaluationResult result = new VisitEvaluationResult();
        result.setId(UUID.randomUUID());
        result.setScheduledVisit(scheduled);
        result.setVisitActivity(activity);
        result.setPlannedVisit(plannedVisit);
        result.setResultValue(value);
        result.setRecordedAt(recordedAt);
        return result;
    }
}
