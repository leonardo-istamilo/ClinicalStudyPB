package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VisitActivityServiceTest {
    @Mock PlannedVisitRepository visits;
    @Mock VisitActivityRepository activities;
    @InjectMocks VisitActivityService service;
    private Study study;
    private PlannedVisit visit;

    @BeforeEach
    void setUp() {
        study = new Study();
        study.setId(UUID.randomUUID());
        visit = new PlannedVisit();
        visit.setId(UUID.randomUUID());
        visit.setStudy(study);
    }

    private void existingVisit() {
        when(visits.findByIdAndStudyId(visit.getId(), study.getId())).thenReturn(Optional.of(visit));
    }

    private VisitActivity activity() {
        VisitActivity activity = new VisitActivity();
        activity.setId(UUID.randomUUID());
        activity.setStudy(study);
        activity.setPlannedVisit(visit);
        activity.setName("Atividade ficticia");
        activity.setActivityOrder(2);
        activity.onCreate();
        return activity;
    }

    private void saveActivity() {
        when(activities.save(any(VisitActivity.class))).thenAnswer(call -> {
            VisitActivity activity = call.getArgument(0);
            if (activity.getId() == null) activity.setId(UUID.randomUUID());
            activity.onCreate();
            return activity;
        });
    }

    @Test
    void createsActivityLinkedToVisitAndNormalizesText() {
        existingVisit();
        saveActivity();
        var response = service.create(study.getId(), visit.getId(),
                new VisitActivityRequest("  Medicao  ", "  Dados ficticios  ", 1));
        assertThat(response.studyId()).isEqualTo(study.getId());
        assertThat(response.visitId()).isEqualTo(visit.getId());
        assertThat(response.name()).isEqualTo("Medicao");
        assertThat(response.description()).isEqualTo("Dados ficticios");
        assertThat(response.order()).isEqualTo(1);
        assertThat(response.createdAt()).isNotNull();
        verify(activities).existsByPlannedVisitIdAndActivityOrder(visit.getId(), 1);
    }

    @Test
    void appendsActivityWhenOrderIsOmitted() {
        existingVisit();
        saveActivity();
        when(activities.findMaxOrderByVisitId(visit.getId())).thenReturn(3);
        var response = service.create(study.getId(), visit.getId(),
                new VisitActivityRequest("Medicao", null, null));
        assertThat(response.order()).isEqualTo(4);
        assertThat(response.description()).isEmpty();
        verify(activities).existsByPlannedVisitIdAndActivityOrder(visit.getId(), 4);
    }

    @Test
    void rejectsMissingVisitWithoutSaving() {
        assertThatThrownBy(() -> service.create(study.getId(), visit.getId(),
                new VisitActivityRequest("Medicao", null, 1)))
                .isInstanceOf(ResourceNotFoundException.class);
        verifyNoInteractions(activities);
    }

    @Test
    void rejectsDuplicateOrderWithoutSaving() {
        existingVisit();
        when(activities.existsByPlannedVisitIdAndActivityOrder(visit.getId(), 1)).thenReturn(true);
        assertThatThrownBy(() -> service.create(study.getId(), visit.getId(),
                new VisitActivityRequest("Medicao", null, 1)))
                .isInstanceOf(ConflictException.class);
        verify(activities, never()).save(any());
    }

    @Test
    void listsActivitiesOfRequestedVisit() {
        existingVisit();
        VisitActivity activity = activity();
        when(activities.findByPlannedVisitIdOrderByActivityOrderAscIdAsc(visit.getId()))
                .thenReturn(List.of(activity));
        var result = service.list(study.getId(), visit.getId());
        assertThat(result).extracting(VisitActivityResponse::id).containsExactly(activity.getId());
        assertThat(result.getFirst().visitId()).isEqualTo(visit.getId());
    }

    @Test
    void updatesActivityKeepingOrderWhenOmitted() {
        existingVisit();
        VisitActivity activity = activity();
        when(activities.findByIdAndStudyIdAndPlannedVisitId(activity.getId(), study.getId(), visit.getId()))
                .thenReturn(Optional.of(activity));
        saveActivity();
        var response = service.update(study.getId(), visit.getId(), activity.getId(),
                new VisitActivityRequest("  Nova medicao  ", null, null));
        assertThat(response.order()).isEqualTo(2);
        assertThat(response.name()).isEqualTo("Nova medicao");
        assertThat(response.description()).isEmpty();
        verify(activities).existsByPlannedVisitIdAndActivityOrderAndIdNot(visit.getId(), 2, activity.getId());
    }

    @Test
    void updatesOrderAndDescription() {
        existingVisit();
        VisitActivity activity = activity();
        when(activities.findByIdAndStudyIdAndPlannedVisitId(activity.getId(), study.getId(), visit.getId()))
                .thenReturn(Optional.of(activity));
        saveActivity();
        var response = service.update(study.getId(), visit.getId(), activity.getId(),
                new VisitActivityRequest("Medicao", "  Atualizada  ", 5));
        assertThat(response.order()).isEqualTo(5);
        assertThat(response.description()).isEqualTo("Atualizada");
        verify(activities).existsByPlannedVisitIdAndActivityOrderAndIdNot(visit.getId(), 5, activity.getId());
    }

    @Test
    void rejectsMissingActivityInRequestedStudyAndVisit() {
        existingVisit();
        UUID id = UUID.randomUUID();
        assertThatThrownBy(() -> service.update(study.getId(), visit.getId(), id,
                new VisitActivityRequest("Medicao", null, 1)))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(activities).findByIdAndStudyIdAndPlannedVisitId(id, study.getId(), visit.getId());
        verify(activities, never()).save(any());
    }

    @Test
    void rejectsUpdateWhenOrderBelongsToAnotherActivity() {
        existingVisit();
        VisitActivity activity = activity();
        when(activities.findByIdAndStudyIdAndPlannedVisitId(activity.getId(), study.getId(), visit.getId()))
                .thenReturn(Optional.of(activity));
        when(activities.existsByPlannedVisitIdAndActivityOrderAndIdNot(visit.getId(), 5, activity.getId()))
                .thenReturn(true);
        assertThatThrownBy(() -> service.update(study.getId(), visit.getId(), activity.getId(),
                new VisitActivityRequest("Medicao", null, 5)))
                .isInstanceOf(ConflictException.class);
        assertThat(activity.getActivityOrder()).isEqualTo(2);
        verify(activities, never()).save(any());
    }
}
