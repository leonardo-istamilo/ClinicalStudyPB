package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PlannedVisitServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock PlannedVisitRepository plannedVisitRepository;
    @Mock VisitActivityRepository visitActivityRepository;
    @InjectMocks PlannedVisitService plannedVisitService;

    @Test
    void createsVisitWithValidData() {
        Study study = study();
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(plannedVisitRepository.existsByStudyIdAndVisitOrder(study.getId(), 1)).thenReturn(false);
        when(plannedVisitRepository.save(any(PlannedVisit.class))).thenAnswer(invocation -> {
            PlannedVisit visit = invocation.getArgument(0);
            visit.setId(UUID.randomUUID());
            visit.onCreate();
            return visit;
        });
        when(visitActivityRepository.findByPlannedVisitIdOrderByActivityOrderAscIdAsc(any()))
                .thenReturn(List.of());

        PlannedVisitResponse response = plannedVisitService.create(study.getId(),
                new PlannedVisitRequest("  Visita inicial  ", 1, 0,
                        "  Coleta inicial  ", null, null));

        ArgumentCaptor<PlannedVisit> saved = ArgumentCaptor.forClass(PlannedVisit.class);
        verify(plannedVisitRepository).save(saved.capture());
        assertThat(saved.getValue().getStudy()).isSameAs(study);
        assertThat(saved.getValue().getName()).isEqualTo("Visita inicial");
        assertThat(saved.getValue().getVisitOrder()).isEqualTo(1);
        assertThat(saved.getValue().getRelativeDay()).isZero();
        assertThat(saved.getValue().getDescription()).isEqualTo("Coleta inicial");
        assertThat(saved.getValue().getWindowBeforeDays()).isZero();
        assertThat(saved.getValue().getWindowAfterDays()).isZero();
        assertThat(response.studyId()).isEqualTo(study.getId());
        assertThat(response.name()).isEqualTo("Visita inicial");
        assertThat(response.order()).isEqualTo(1);
        assertThat(response.day()).isZero();
        assertThat(response.activities()).isEmpty();
    }

    @Test
    void createsVisitAtEndWhenOrderIsOmitted() {
        Study study = study();
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(plannedVisitRepository.findMaxOrder(study.getId())).thenReturn(3);
        when(plannedVisitRepository.existsByStudyIdAndVisitOrder(study.getId(), 4)).thenReturn(false);
        when(plannedVisitRepository.save(any(PlannedVisit.class))).thenAnswer(invocation -> {
            PlannedVisit visit = invocation.getArgument(0);
            visit.setId(UUID.randomUUID());
            visit.onCreate();
            return visit;
        });
        when(visitActivityRepository.findByPlannedVisitIdOrderByActivityOrderAscIdAsc(any()))
                .thenReturn(List.of());

        PlannedVisitResponse response = plannedVisitService.create(study.getId(),
                new PlannedVisitRequest("Acompanhamento", null, 30, null, 2, 5));

        assertThat(response.order()).isEqualTo(4);
        verify(plannedVisitRepository).findMaxOrder(study.getId());
    }

    @Test
    void rejectsCreationWhenStudyDoesNotExist() {
        UUID studyId = UUID.randomUUID();
        when(studyRepository.findById(studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> plannedVisitService.create(studyId,
                new PlannedVisitRequest("Visita inicial", 1, 0, null, null, null)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Estudo não encontrado");

        verify(plannedVisitRepository, never()).save(any());
        verify(plannedVisitRepository, never()).existsByStudyIdAndVisitOrder(any(), any());
    }

    @Test
    void rejectsDuplicateVisitOrderInStudy() {
        Study study = study();
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(plannedVisitRepository.existsByStudyIdAndVisitOrder(study.getId(), 1)).thenReturn(true);

        assertThatThrownBy(() -> plannedVisitService.create(study.getId(),
                new PlannedVisitRequest("Visita inicial", 1, 0, null, null, null)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Já existe uma visita prevista com a ordem 1 neste estudo");

        verify(plannedVisitRepository, never()).save(any());
    }

    @Test
    void updatesVisitWithoutChangingItsOrderWhenOmitted() {
        Study study = study();
        PlannedVisit visit = new PlannedVisit();
        visit.setId(UUID.randomUUID());
        visit.setStudy(study);
        visit.setVisitOrder(3);
        when(plannedVisitRepository.findByIdAndStudyId(visit.getId(), study.getId())).thenReturn(Optional.of(visit));
        when(plannedVisitRepository.save(visit)).thenReturn(visit);
        when(visitActivityRepository.findByPlannedVisitIdOrderByActivityOrderAscIdAsc(visit.getId())).thenReturn(List.of());

        var result = plannedVisitService.update(study.getId(), visit.getId(),
                new PlannedVisitRequest("  Retorno  ", null, 14, null, 2, 4));

        assertThat(result.name()).isEqualTo("Retorno");
        assertThat(result.order()).isEqualTo(3);
        assertThat(result.day()).isEqualTo(14);
        assertThat(visit.getWindowBeforeDays()).isEqualTo(2);
        assertThat(visit.getWindowAfterDays()).isEqualTo(4);
        verify(plannedVisitRepository).existsByStudyIdAndVisitOrderAndIdNot(study.getId(), 3, visit.getId());
    }

    @Test
    void rejectsUpdatingToAnOrderAlreadyUsedByAnotherVisit() {
        Study study = study();
        PlannedVisit visit = new PlannedVisit();
        visit.setId(UUID.randomUUID());
        when(plannedVisitRepository.findByIdAndStudyId(visit.getId(), study.getId())).thenReturn(Optional.of(visit));
        when(plannedVisitRepository.existsByStudyIdAndVisitOrderAndIdNot(study.getId(), 2, visit.getId())).thenReturn(true);

        assertThatThrownBy(() -> plannedVisitService.update(study.getId(), visit.getId(),
                new PlannedVisitRequest("Retorno", 2, 14, null, null, null)))
                .isInstanceOf(ConflictException.class);
        verify(plannedVisitRepository, never()).save(any());
    }

    @Test
    void refusesUpdatingVisitOutsideTheSelectedStudy() {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(plannedVisitRepository.findByIdAndStudyId(visitId, studyId)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> plannedVisitService.update(studyId, visitId,
                new PlannedVisitRequest("Retorno", 1, 14, null, null, null)))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(plannedVisitRepository, never()).save(any());
    }

    private Study study() {
        Study study = new Study();
        study.setId(UUID.randomUUID());
        study.setTitle("Estudo fictício");
        return study;
    }
}
