package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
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
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** RF12: regras de agendamento no service. */
@ExtendWith(MockitoExtension.class)
class ScheduledVisitServiceTest {

    private static final Instant FUTURE = Instant.parse("2030-01-15T14:00:00Z");
    private static final Instant ANOTHER_FUTURE = Instant.parse("2030-01-20T09:30:00Z");

    @Mock StudyRepository studyRepository;
    @Mock IncludedParticipantRepository participantRepository;
    @Mock PlannedVisitRepository plannedVisitRepository;
    @Mock ScheduledVisitRepository scheduledVisitRepository;
    @InjectMocks ScheduledVisitService service;

    // ---------- criar ----------

    @Test
    void schedulesVisitForIncludedParticipantInAgendadaStatus() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        PlannedVisit plannedVisit = plannedVisit(study);
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(plannedVisit.getId(), study.getId()))
                .thenReturn(Optional.of(plannedVisit));
        when(scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitId(
                participant.getId(), plannedVisit.getId())).thenReturn(false);
        when(scheduledVisitRepository.save(any(ScheduledVisit.class))).thenAnswer(invocation -> {
            ScheduledVisit saved = invocation.getArgument(0);
            saved.setId(UUID.randomUUID());
            saved.onCreate();
            return saved;
        });

        ScheduledVisitResponse response = service.create(study.getId(),
                new ScheduledVisitRequest(participant.getId(), plannedVisit.getId(), FUTURE));

        ArgumentCaptor<ScheduledVisit> captor = ArgumentCaptor.forClass(ScheduledVisit.class);
        verify(scheduledVisitRepository).save(captor.capture());
        assertThat(captor.getValue().getStudy()).isSameAs(study);
        assertThat(captor.getValue().getIncludedParticipant()).isSameAs(participant);
        assertThat(captor.getValue().getPlannedVisit()).isSameAs(plannedVisit);
        assertThat(captor.getValue().getScheduledAt()).isEqualTo(FUTURE);
        assertThat(response.id()).isNotNull();
        assertThat(response.studyId()).isEqualTo(study.getId());
        assertThat(response.includedParticipantId()).isEqualTo(participant.getId());
        assertThat(response.plannedVisitId()).isEqualTo(plannedVisit.getId());
        assertThat(response.plannedVisitName()).isEqualTo("Visita inicial");
        assertThat(response.scheduledAt()).isEqualTo(FUTURE);
        assertThat(response.status()).isEqualTo(ScheduledVisitStatus.AGENDADA);
        assertThat(response.createdAt()).isNotNull();
    }

    @Test
    void rejectsSchedulingWhenStudyDoesNotExist() {
        UUID studyId = UUID.randomUUID();
        when(studyRepository.findById(studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.create(studyId,
                new ScheduledVisitRequest(UUID.randomUUID(), UUID.randomUUID(), FUTURE)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Estudo não encontrado");

        verifyNoInteractions(participantRepository, plannedVisitRepository, scheduledVisitRepository);
    }

    @Test
    void rejectsParticipantNotIncludedInTheStudy() {
        Study study = study();
        UUID participantId = UUID.randomUUID();
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(participantRepository.findByIdAndStudyIdForUpdate(participantId, study.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.create(study.getId(),
                new ScheduledVisitRequest(participantId, UUID.randomUUID(), FUTURE)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Participante não incluído neste estudo");

        verifyNoInteractions(plannedVisitRepository);
        verify(scheduledVisitRepository, never()).save(any());
    }

    @Test
    void rejectsPlannedVisitOutsideTheStudyProtocol() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        UUID plannedVisitId = UUID.randomUUID();
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(plannedVisitId, study.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.create(study.getId(),
                new ScheduledVisitRequest(participant.getId(), plannedVisitId, FUTURE)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Visita prevista não encontrada neste estudo");

        verify(scheduledVisitRepository, never()).save(any());
    }

    @Test
    void rejectsDuplicateScheduleForSameParticipantAndPlannedVisit() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        PlannedVisit plannedVisit = plannedVisit(study);
        when(studyRepository.findById(study.getId())).thenReturn(Optional.of(study));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(plannedVisit.getId(), study.getId()))
                .thenReturn(Optional.of(plannedVisit));
        when(scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitId(
                participant.getId(), plannedVisit.getId())).thenReturn(true);

        assertThatThrownBy(() -> service.create(study.getId(),
                new ScheduledVisitRequest(participant.getId(), plannedVisit.getId(), FUTURE)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Já existe agendamento para este participante e visita prevista");

        verify(scheduledVisitRepository, never()).save(any());
    }

    // ---------- consultar ----------

    @Test
    void listsStudySchedulesInRepositoryOrder() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        PlannedVisit plannedVisit = plannedVisit(study);
        ScheduledVisit first = scheduled(study, participant, plannedVisit, ScheduledVisitStatus.AGENDADA, FUTURE);
        ScheduledVisit second = scheduled(study, participant, plannedVisit, ScheduledVisitStatus.CANCELADA, ANOTHER_FUTURE);
        when(studyRepository.existsById(study.getId())).thenReturn(true);
        when(scheduledVisitRepository.findByStudyIdOrderByScheduledAtAscIdAsc(study.getId()))
                .thenReturn(List.of(first, second));

        List<ScheduledVisitResponse> result = service.list(study.getId());

        assertThat(result).extracting(ScheduledVisitResponse::id).containsExactly(first.getId(), second.getId());
        assertThat(result).extracting(ScheduledVisitResponse::status)
                .containsExactly(ScheduledVisitStatus.AGENDADA, ScheduledVisitStatus.CANCELADA);
    }

    @Test
    void listReturnsEmptyListWhenThereAreNoSchedules() {
        Study study = study();
        when(studyRepository.existsById(study.getId())).thenReturn(true);
        when(scheduledVisitRepository.findByStudyIdOrderByScheduledAtAscIdAsc(study.getId())).thenReturn(List.of());

        assertThat(service.list(study.getId())).isEmpty();
    }

    @Test
    void listRejectsMissingStudy() {
        UUID studyId = UUID.randomUUID();
        when(studyRepository.existsById(studyId)).thenReturn(false);

        assertThatThrownBy(() -> service.list(studyId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Estudo não encontrado");

        verifyNoInteractions(scheduledVisitRepository);
    }

    // ---------- alterar ----------

    @Test
    void updatesScheduleStillInAgendadaStatusKeepingTheSameRecord() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        PlannedVisit plannedVisit = plannedVisit(study);
        ScheduledVisit item = scheduled(study, participant, plannedVisit, ScheduledVisitStatus.AGENDADA, FUTURE);
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(item.getId(), study.getId()))
                .thenReturn(Optional.of(item));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(plannedVisit.getId(), study.getId()))
                .thenReturn(Optional.of(plannedVisit));
        when(scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitIdAndIdNot(
                participant.getId(), plannedVisit.getId(), item.getId())).thenReturn(false);
        when(scheduledVisitRepository.save(item)).thenReturn(item);

        ScheduledVisitResponse response = service.update(study.getId(), item.getId(),
                new ScheduledVisitRequest(participant.getId(), plannedVisit.getId(), ANOTHER_FUTURE));

        assertThat(item.getScheduledAt()).isEqualTo(ANOTHER_FUTURE);
        assertThat(response.id()).isEqualTo(item.getId());
        assertThat(response.scheduledAt()).isEqualTo(ANOTHER_FUTURE);
        assertThat(response.status()).isEqualTo(ScheduledVisitStatus.AGENDADA);
        var locks = inOrder(participantRepository, scheduledVisitRepository);
        locks.verify(participantRepository).findByIdAndStudyIdForUpdate(participant.getId(), study.getId());
        locks.verify(scheduledVisitRepository).findByIdAndStudyIdForUpdate(item.getId(), study.getId());
    }

    @Test
    void updateCanMoveTheScheduleToAnotherPlannedVisit() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        PlannedVisit original = plannedVisit(study);
        PlannedVisit target = plannedVisit(study);
        target.setName("Visita de seguimento");
        ScheduledVisit item = scheduled(study, participant, original, ScheduledVisitStatus.AGENDADA, FUTURE);
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(item.getId(), study.getId()))
                .thenReturn(Optional.of(item));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(target.getId(), study.getId())).thenReturn(Optional.of(target));
        when(scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitIdAndIdNot(
                participant.getId(), target.getId(), item.getId())).thenReturn(false);
        when(scheduledVisitRepository.save(item)).thenReturn(item);

        ScheduledVisitResponse response = service.update(study.getId(), item.getId(),
                new ScheduledVisitRequest(participant.getId(), target.getId(), ANOTHER_FUTURE));

        assertThat(item.getPlannedVisit()).isSameAs(target);
        assertThat(response.plannedVisitName()).isEqualTo("Visita de seguimento");
    }

    @ParameterizedTest
    @EnumSource(value = ScheduledVisitStatus.class, names = {"REALIZADA", "AUSENTE", "CANCELADA"})
    void rejectsUpdateWhenVisitIsNotAgendada(ScheduledVisitStatus current) {
        Study study = study();
        ScheduledVisit item = scheduled(study, participant(study), plannedVisit(study), current, FUTURE);
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(item.getId(), study.getId()))
                .thenReturn(Optional.of(item));

        assertThatThrownBy(() -> service.update(study.getId(), item.getId(),
                new ScheduledVisitRequest(UUID.randomUUID(), UUID.randomUUID(), ANOTHER_FUTURE)))
                .isInstanceOf(BusinessException.class)
                .hasMessage("Somente visitas AGENDADA podem ser alteradas");

        assertThat(item.getScheduledAt()).isEqualTo(FUTURE);
        verify(scheduledVisitRepository, never()).save(any());
    }

    @Test
    void rejectsUpdateOfUnknownSchedule() {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(scheduledVisitId, studyId))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(studyId, scheduledVisitId,
                new ScheduledVisitRequest(participantId, UUID.randomUUID(), ANOTHER_FUTURE)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Agendamento não encontrado");

        verify(participantRepository).findByIdAndStudyIdForUpdate(participantId, studyId);
        verifyNoInteractions(plannedVisitRepository);
        verify(scheduledVisitRepository, never()).save(any());
    }

    @Test
    void rejectsUpdateWithParticipantOutsideTheStudy() {
        Study study = study();
        ScheduledVisit item = scheduled(study, participant(study), plannedVisit(study),
                ScheduledVisitStatus.AGENDADA, FUTURE);
        UUID otherParticipant = UUID.randomUUID();
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(item.getId(), study.getId()))
                .thenReturn(Optional.of(item));
        when(participantRepository.findByIdAndStudyIdForUpdate(otherParticipant, study.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(study.getId(), item.getId(),
                new ScheduledVisitRequest(otherParticipant, UUID.randomUUID(), ANOTHER_FUTURE)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Participante não incluído neste estudo");

        verify(scheduledVisitRepository, never()).save(any());
    }

    @Test
    void rejectsUpdateWithPlannedVisitOutsideTheProtocol() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        ScheduledVisit item = scheduled(study, participant, plannedVisit(study), ScheduledVisitStatus.AGENDADA, FUTURE);
        UUID otherVisit = UUID.randomUUID();
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(item.getId(), study.getId()))
                .thenReturn(Optional.of(item));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(otherVisit, study.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(study.getId(), item.getId(),
                new ScheduledVisitRequest(participant.getId(), otherVisit, ANOTHER_FUTURE)))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Visita prevista não encontrada neste estudo");
    }

    @Test
    void rejectsUpdateThatDuplicatesAnotherSchedule() {
        Study study = study();
        IncludedParticipant participant = participant(study);
        PlannedVisit plannedVisit = plannedVisit(study);
        ScheduledVisit item = scheduled(study, participant, plannedVisit, ScheduledVisitStatus.AGENDADA, FUTURE);
        when(scheduledVisitRepository.findByIdAndStudyIdForUpdate(item.getId(), study.getId()))
                .thenReturn(Optional.of(item));
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
        when(plannedVisitRepository.findByIdAndStudyId(plannedVisit.getId(), study.getId()))
                .thenReturn(Optional.of(plannedVisit));
        when(scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitIdAndIdNot(
                participant.getId(), plannedVisit.getId(), item.getId())).thenReturn(true);

        assertThatThrownBy(() -> service.update(study.getId(), item.getId(),
                new ScheduledVisitRequest(participant.getId(), plannedVisit.getId(), ANOTHER_FUTURE)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Já existe agendamento para este participante e visita prevista");

        verify(scheduledVisitRepository, never()).save(any());
    }

    // ---------- fixtures ----------

    private Study study() {
        Study study = new Study();
        study.setId(UUID.randomUUID());
        study.setTitle("Estudo fictício");
        return study;
    }

    private IncludedParticipant participant(Study study) {
        IncludedParticipant participant = new IncludedParticipant();
        participant.setId(UUID.randomUUID());
        participant.setStudy(study);
        return participant;
    }

    private PlannedVisit plannedVisit(Study study) {
        PlannedVisit visit = new PlannedVisit();
        visit.setId(UUID.randomUUID());
        visit.setStudy(study);
        visit.setName("Visita inicial");
        visit.setVisitOrder(1);
        visit.setRelativeDay(0);
        return visit;
    }

    private ScheduledVisit scheduled(Study study, IncludedParticipant participant, PlannedVisit plannedVisit,
                                     ScheduledVisitStatus status, Instant scheduledAt) {
        ScheduledVisit scheduled = new ScheduledVisit();
        scheduled.setId(UUID.randomUUID());
        scheduled.setStudy(study);
        scheduled.setIncludedParticipant(participant);
        scheduled.setPlannedVisit(plannedVisit);
        scheduled.setScheduledAt(scheduledAt);
        scheduled.setStatus(status);
        scheduled.setCreatedAt(Instant.parse("2026-11-14T10:00:00Z"));
        return scheduled;
    }
}
