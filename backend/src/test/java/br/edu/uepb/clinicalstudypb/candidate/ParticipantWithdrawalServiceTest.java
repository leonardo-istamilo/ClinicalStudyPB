package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import br.edu.uepb.clinicalstudypb.visit.PlannedVisit;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisit;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import br.edu.uepb.clinicalstudypb.visit.VisitStatusHistory;
import br.edu.uepb.clinicalstudypb.visit.VisitStatusHistoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** RF16: retirada do participante, unicidade e efeitos sobre as visitas agendadas. */
@ExtendWith(MockitoExtension.class)
class ParticipantWithdrawalServiceTest {

    private static final Instant NOW = Instant.parse("2026-11-20T15:00:00Z");

    @Mock IncludedParticipantRepository participantRepository;
    @Mock ParticipantWithdrawalRequestRepository requestRepository;
    @Mock ScheduledVisitRepository visitRepository;
    @Mock VisitStatusHistoryRepository historyRepository;
    @Mock UserRepository userRepository;

    private ParticipantWithdrawalService service;
    private Study study;
    private IncludedParticipant participant;
    private User coordinator;

    @BeforeEach
    void setUp() {
        service = new ParticipantWithdrawalService(participantRepository, requestRepository, visitRepository, historyRepository,
                userRepository, Clock.fixed(NOW, ZoneOffset.UTC));
        study = new Study();
        study.setId(UUID.randomUUID());
        participant = new IncludedParticipant();
        participant.setId(UUID.randomUUID());
        participant.setStudy(study);
        coordinator = TestData.user(Role.COORDENADOR, true);
    }

    @Test
    void fulfillsPendingRequestWithTheDirectWithdrawalAudit() {
        stubParticipantForUpdate();
        stubActor();
        ParticipantWithdrawalRequest pending = new ParticipantWithdrawalRequest();
        pending.setReason("Justificativa original");
        when(requestRepository.findByParticipantIdAndStatus(participant.getId(), WithdrawalRequestStatus.PENDENTE))
                .thenReturn(Optional.of(pending));

        service.withdraw(study.getId(), participant.getId(), new WithdrawalRequest("Registro direto"),
                coordinator.getEmail());

        assertThat(pending.getStatus()).isEqualTo(WithdrawalRequestStatus.EFETIVADA);
        assertThat(pending.getProcessedAt()).isEqualTo(NOW);
        assertThat(pending.getProcessedBy()).isSameAs(coordinator);
        assertThat(pending.getReason()).isEqualTo("Justificativa original");
        assertThat(participant.getWithdrawalReason()).isEqualTo("Registro direto");
    }

    private void stubParticipantForUpdate() {
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
    }

    private void stubActor() {
        when(userRepository.findByEmail(coordinator.getEmail())).thenReturn(Optional.of(coordinator));
    }

    private ScheduledVisit scheduled() {
        PlannedVisit planned = new PlannedVisit();
        planned.setId(UUID.randomUUID());
        ScheduledVisit visit = new ScheduledVisit();
        visit.setId(UUID.randomUUID());
        visit.setStudy(study);
        visit.setIncludedParticipant(participant);
        visit.setPlannedVisit(planned);
        visit.setScheduledAt(Instant.parse("2026-12-01T10:00:00Z"));
        visit.setStatus(ScheduledVisitStatus.AGENDADA);
        return visit;
    }

    @Test
    void persistsWithdrawalWithServerDateReasonAndResponsibleUser() {
        stubParticipantForUpdate();
        stubActor();
        when(visitRepository.findByParticipantAndStatusForUpdate(participant.getId(), study.getId(),
                ScheduledVisitStatus.AGENDADA)).thenReturn(List.of());

        WithdrawalResponse response = service.withdraw(study.getId(), participant.getId(),
                new WithdrawalRequest("  Mudou de cidade (fictício)  "), coordinator.getEmail());

        assertThat(response.participantId()).isEqualTo(participant.getId());
        assertThat(response.studyId()).isEqualTo(study.getId());
        assertThat(response.withdrawnAt()).isEqualTo(NOW);
        assertThat(response.reason()).isEqualTo("Mudou de cidade (fictício)");
        assertThat(response.registeredById()).isEqualTo(coordinator.getId());
        assertThat(response.cancelledVisits()).isZero();
        assertThat(participant.isWithdrawn()).isTrue();
        assertThat(participant.getWithdrawnAt()).isEqualTo(NOW);
        assertThat(participant.getWithdrawnBy()).isSameAs(coordinator);
        verify(participantRepository).save(participant);
    }

    @Test
    void reasonIsOptional() {
        stubParticipantForUpdate();
        stubActor();
        when(visitRepository.findByParticipantAndStatusForUpdate(any(), any(), any())).thenReturn(List.of());

        WithdrawalResponse blank = service.withdraw(study.getId(), participant.getId(),
                new WithdrawalRequest("   "), coordinator.getEmail());

        assertThat(blank.reason()).isNull();
        assertThat(participant.getWithdrawalReason()).isNull();
    }

    @Test
    void requestBodyIsOptional() {
        stubParticipantForUpdate();
        stubActor();
        when(visitRepository.findByParticipantAndStatusForUpdate(any(), any(), any())).thenReturn(List.of());

        WithdrawalResponse response = service.withdraw(study.getId(), participant.getId(), null,
                coordinator.getEmail());

        assertThat(response.reason()).isNull();
        assertThat(response.withdrawnAt()).isEqualTo(NOW);
    }

    @Test
    void cancelsPendingVisitsAndRecordsStatusHistory() {
        ScheduledVisit first = scheduled();
        ScheduledVisit second = scheduled();
        stubParticipantForUpdate();
        stubActor();
        when(visitRepository.findByParticipantAndStatusForUpdate(participant.getId(), study.getId(),
                ScheduledVisitStatus.AGENDADA)).thenReturn(List.of(first, second));

        WithdrawalResponse response = service.withdraw(study.getId(), participant.getId(),
                new WithdrawalRequest("Desistência"), coordinator.getEmail());

        assertThat(response.cancelledVisits()).isEqualTo(2);
        assertThat(first.getStatus()).isEqualTo(ScheduledVisitStatus.CANCELADA);
        assertThat(second.getStatus()).isEqualTo(ScheduledVisitStatus.CANCELADA);
        verify(visitRepository).save(first);
        verify(visitRepository).save(second);
        ArgumentCaptor<VisitStatusHistory> captor = ArgumentCaptor.forClass(VisitStatusHistory.class);
        verify(historyRepository, times(2)).save(captor.capture());
        assertThat(captor.getAllValues()).allSatisfy(history -> {
            assertThat(history.getPreviousStatus()).isEqualTo(ScheduledVisitStatus.AGENDADA);
            assertThat(history.getNewStatus()).isEqualTo(ScheduledVisitStatus.CANCELADA);
            assertThat(history.getChangedBy()).isSameAs(coordinator);
        });
        assertThat(captor.getAllValues()).extracting(VisitStatusHistory::getScheduledVisit)
                .containsExactly(first, second);
    }

    @Test
    void rejectsSecondWithdrawal() {
        participant.setWithdrawnAt(Instant.parse("2026-11-10T10:00:00Z"));
        stubParticipantForUpdate();

        assertThatThrownBy(() -> service.withdraw(study.getId(), participant.getId(),
                new WithdrawalRequest("De novo"), coordinator.getEmail()))
                .isInstanceOf(ConflictException.class)
                .hasMessage("O participante já foi retirado do estudo");

        assertThat(participant.getWithdrawnAt()).isEqualTo(Instant.parse("2026-11-10T10:00:00Z"));
        verify(participantRepository, never()).save(any());
        verifyNoInteractions(visitRepository, historyRepository);
    }

    @Test
    void rejectsParticipantOutsideTheStudy() {
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.withdraw(study.getId(), participant.getId(), null, coordinator.getEmail()))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Participante não incluído neste estudo");

        verify(participantRepository, never()).save(any());
        verifyNoInteractions(visitRepository, historyRepository);
    }

    @Test
    void rejectsUnknownAuthenticatedUser() {
        stubParticipantForUpdate();
        when(userRepository.findByEmail("ninguem@test.local")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.withdraw(study.getId(), participant.getId(), null, "ninguem@test.local"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Usuário autenticado não encontrado");

        assertThat(participant.isWithdrawn()).isFalse();
        verify(participantRepository, never()).save(any());
    }

    @Test
    void getReturnsRegisteredWithdrawal() {
        participant.setWithdrawnAt(NOW);
        participant.setWithdrawnBy(coordinator);
        participant.setWithdrawalReason("Desistência");
        when(participantRepository.findByIdAndStudyId(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));

        WithdrawalResponse response = service.get(study.getId(), participant.getId());

        assertThat(response.withdrawnAt()).isEqualTo(NOW);
        assertThat(response.reason()).isEqualTo("Desistência");
        assertThat(response.registeredById()).isEqualTo(coordinator.getId());
    }

    @Test
    void getRejectsParticipantNotWithdrawn() {
        when(participantRepository.findByIdAndStudyId(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));

        assertThatThrownBy(() -> service.get(study.getId(), participant.getId()))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("O participante não foi retirado do estudo");
    }

    @Test
    void getRejectsParticipantOutsideTheStudy() {
        when(participantRepository.findByIdAndStudyId(participant.getId(), study.getId()))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.get(study.getId(), participant.getId()))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Participante não incluído neste estudo");
    }
}
