package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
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

/** RF13: transições de situação e histórico. */
@ExtendWith(MockitoExtension.class)
class ScheduledVisitStatusServiceTest {

    private static final String EMAIL = "coordenador@test.local";

    @Mock ScheduledVisitRepository visitRepository;
    @Mock VisitStatusHistoryRepository historyRepository;
    @Mock UserRepository userRepository;
    @InjectMocks ScheduledVisitStatusService service;

    @ParameterizedTest
    @CsvSource({"REALIZADA", "AUSENTE", "CANCELADA"})
    void registersTransitionFromAgendadaAndItsHistory(ScheduledVisitStatus target) {
        UUID studyId = UUID.randomUUID();
        ScheduledVisit visit = visit(studyId, ScheduledVisitStatus.AGENDADA);
        User actor = user();
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), studyId)).thenReturn(Optional.of(visit));
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(actor));
        when(visitRepository.save(visit)).thenReturn(visit);

        ScheduledVisitResponse response = service.change(studyId, visit.getId(), target, EMAIL);

        assertThat(visit.getStatus()).isEqualTo(target);
        assertThat(response.status()).isEqualTo(target);
        assertThat(response.id()).isEqualTo(visit.getId());
        ArgumentCaptor<VisitStatusHistory> captor = ArgumentCaptor.forClass(VisitStatusHistory.class);
        verify(historyRepository).save(captor.capture());
        assertThat(captor.getValue().getScheduledVisit()).isSameAs(visit);
        assertThat(captor.getValue().getPreviousStatus()).isEqualTo(ScheduledVisitStatus.AGENDADA);
        assertThat(captor.getValue().getNewStatus()).isEqualTo(target);
        assertThat(captor.getValue().getChangedBy()).isSameAs(actor);
    }

    @ParameterizedTest
    @CsvSource({
            "AGENDADA,AGENDADA",
            "REALIZADA,AGENDADA", "REALIZADA,REALIZADA", "REALIZADA,AUSENTE", "REALIZADA,CANCELADA",
            "AUSENTE,AGENDADA", "AUSENTE,REALIZADA", "AUSENTE,AUSENTE", "AUSENTE,CANCELADA",
            "CANCELADA,AGENDADA", "CANCELADA,REALIZADA", "CANCELADA,AUSENTE", "CANCELADA,CANCELADA"
    })
    void rejectsInvalidTransitionsWithoutChangingOrRecordingAnything(
            ScheduledVisitStatus current, ScheduledVisitStatus target) {
        UUID studyId = UUID.randomUUID();
        ScheduledVisit visit = visit(studyId, current);
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), studyId)).thenReturn(Optional.of(visit));

        assertThatThrownBy(() -> service.change(studyId, visit.getId(), target, EMAIL))
                .isInstanceOf(ConflictException.class);

        assertThat(visit.getStatus()).isEqualTo(current);
        verify(visitRepository, never()).save(any());
        verifyNoInteractions(historyRepository, userRepository);
    }

    @Test
    void invalidTransitionFromAgendadaListsTheAllowedStatuses() {
        UUID studyId = UUID.randomUUID();
        ScheduledVisit visit = visit(studyId, ScheduledVisitStatus.AGENDADA);
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), studyId)).thenReturn(Optional.of(visit));

        assertThatThrownBy(() -> service.change(studyId, visit.getId(), ScheduledVisitStatus.AGENDADA, EMAIL))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("REALIZADA, AUSENTE, CANCELADA");
    }

    @Test
    void invalidTransitionFromFinalStatusSaysItCannotChange() {
        UUID studyId = UUID.randomUUID();
        ScheduledVisit visit = visit(studyId, ScheduledVisitStatus.REALIZADA);
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), studyId)).thenReturn(Optional.of(visit));

        assertThatThrownBy(() -> service.change(studyId, visit.getId(), ScheduledVisitStatus.CANCELADA, EMAIL))
                .isInstanceOf(ConflictException.class)
                .hasMessage("A visita está REALIZADA e não pode mudar de situação");
    }

    @Test
    void rejectsTransitionOfUnknownSchedule() {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(visitRepository.findByIdAndStudyIdForUpdate(visitId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.change(studyId, visitId, ScheduledVisitStatus.REALIZADA, EMAIL))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Agendamento não encontrado");

        verifyNoInteractions(historyRepository, userRepository);
    }

    @Test
    void rejectsTransitionWhenAuthenticatedUserDoesNotExist() {
        UUID studyId = UUID.randomUUID();
        ScheduledVisit visit = visit(studyId, ScheduledVisitStatus.AGENDADA);
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), studyId)).thenReturn(Optional.of(visit));
        when(userRepository.findByEmail("fantasma@test.local")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.change(studyId, visit.getId(), ScheduledVisitStatus.REALIZADA,
                "fantasma@test.local"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Usuário autenticado não encontrado");

        assertThat(visit.getStatus()).isEqualTo(ScheduledVisitStatus.AGENDADA);
        verifyNoInteractions(historyRepository);
        verify(visitRepository, never()).save(any());
    }

    // ---------- histórico ----------

    @Test
    void listsRecordedTransitionsInRepositoryOrder() {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        User actor = user();
        VisitStatusHistory entry = new VisitStatusHistory();
        entry.setId(UUID.randomUUID());
        entry.setPreviousStatus(ScheduledVisitStatus.AGENDADA);
        entry.setNewStatus(ScheduledVisitStatus.AUSENTE);
        entry.setChangedBy(actor);
        entry.setChangedAt(Instant.parse("2030-01-15T15:00:00Z"));
        when(visitRepository.existsByIdAndStudyId(visitId, studyId)).thenReturn(true);
        when(historyRepository.findByScheduledVisitIdOrderByChangedAtAscIdAsc(visitId)).thenReturn(List.of(entry));

        List<VisitStatusHistoryResponse> result = service.history(studyId, visitId);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(entry.getId());
        assertThat(result.get(0).previousStatus()).isEqualTo(ScheduledVisitStatus.AGENDADA);
        assertThat(result.get(0).newStatus()).isEqualTo(ScheduledVisitStatus.AUSENTE);
        assertThat(result.get(0).changedById()).isEqualTo(actor.getId());
        assertThat(result.get(0).changedByName()).isEqualTo("Coordenador fictício");
        assertThat(result.get(0).changedAt()).isEqualTo(Instant.parse("2030-01-15T15:00:00Z"));
    }

    @Test
    void historyIsEmptyWhileVisitIsStillAgendada() {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(visitRepository.existsByIdAndStudyId(visitId, studyId)).thenReturn(true);
        when(historyRepository.findByScheduledVisitIdOrderByChangedAtAscIdAsc(visitId)).thenReturn(List.of());

        assertThat(service.history(studyId, visitId)).isEmpty();
    }

    @Test
    void historyRejectsScheduleOfAnotherStudy() {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(visitRepository.existsByIdAndStudyId(visitId, studyId)).thenReturn(false);

        assertThatThrownBy(() -> service.history(studyId, visitId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Agendamento não encontrado");

        verifyNoInteractions(historyRepository);
    }

    // ---------- fixtures ----------

    private User user() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setName("Coordenador fictício");
        user.setEmail(EMAIL);
        user.setRole(Role.COORDENADOR);
        user.setActive(true);
        return user;
    }

    private ScheduledVisit visit(UUID studyId, ScheduledVisitStatus status) {
        Study study = new Study();
        study.setId(studyId);
        IncludedParticipant participant = new IncludedParticipant();
        participant.setId(UUID.randomUUID());
        PlannedVisit planned = new PlannedVisit();
        planned.setId(UUID.randomUUID());
        planned.setName("Visita inicial");
        ScheduledVisit visit = new ScheduledVisit();
        visit.setId(UUID.randomUUID());
        visit.setStudy(study);
        visit.setIncludedParticipant(participant);
        visit.setPlannedVisit(planned);
        visit.setScheduledAt(Instant.parse("2030-01-15T14:00:00Z"));
        visit.setStatus(status);
        return visit;
    }
}
