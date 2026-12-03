package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.Candidate;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VisitAttendanceServiceTest {

    private static final Instant NOW = Instant.parse("2026-12-01T10:00:00Z");
    private static final Instant VISIT_DATE = Instant.parse("2026-12-10T14:00:00Z");
    private static final Instant PROPOSED_DATE = Instant.parse("2026-12-15T15:00:00Z");

    @Mock ScheduledVisitRepository visitRepository;
    @Mock VisitConfirmationRepository confirmationRepository;
    @Mock VisitRescheduleRequestRepository rescheduleRepository;
    @Mock ScheduledVisitService scheduledVisitService;
    @Mock UserRepository userRepository;
    @Mock StudyAccessService studyAccessService;
    @Mock Authentication authentication;

    private VisitAttendanceService service;
    private User participantUser;
    private Study study;
    private IncludedParticipant participant;
    private ScheduledVisit visit;

    @BeforeEach
    void setUp() {
        service = new VisitAttendanceService(visitRepository, confirmationRepository, rescheduleRepository,
                scheduledVisitService, userRepository, studyAccessService, Clock.fixed(NOW, ZoneOffset.UTC));

        participantUser = new User();
        participantUser.setId(UUID.randomUUID());
        participantUser.setEmail("participante@test.local");
        participantUser.setActive(true);

        study = new Study();
        study.setId(UUID.randomUUID());

        Candidate candidate = new Candidate();
        candidate.setCode("CAND-10");

        participant = new IncludedParticipant();
        participant.setId(UUID.randomUUID());
        participant.setStudy(study);
        participant.setCandidate(candidate);
        participant.setUser(participantUser);

        PlannedVisit planned = new PlannedVisit();
        planned.setId(UUID.randomUUID());
        planned.setName("Visita 1");

        visit = new ScheduledVisit();
        visit.setId(UUID.randomUUID());
        visit.setStudy(study);
        visit.setIncludedParticipant(participant);
        visit.setPlannedVisit(planned);
        visit.setScheduledAt(VISIT_DATE);
        visit.setStatus(ScheduledVisitStatus.AGENDADA);
    }

    @Test
    void listsConfirmationsOnlyAfterStudyAuthorization() {
        VisitConfirmation confirmation = new VisitConfirmation();
        confirmation.setId(UUID.randomUUID());
        confirmation.setScheduledVisit(visit);
        confirmation.setConfirmedBy(participantUser);
        confirmation.setConfirmedAt(NOW);
        when(confirmationRepository.findAllByStudyId(study.getId())).thenReturn(List.of(confirmation));

        assertThat(service.listStudyConfirmations(study.getId(), authentication))
                .singleElement().satisfies(response -> {
                    assertThat(response.scheduledVisitId()).isEqualTo(visit.getId());
                    assertThat(response.studyId()).isEqualTo(study.getId());
                    assertThat(response.confirmedAt()).isEqualTo(NOW);
                });
        var order = inOrder(studyAccessService, confirmationRepository);
        order.verify(studyAccessService).requireAccess(study.getId(), authentication);
        order.verify(confirmationRepository).findAllByStudyId(study.getId());
    }

    @Test
    void deniesConfirmationListingWithoutStudyAccess() {
        doThrow(new org.springframework.security.access.AccessDeniedException("Sem vínculo"))
                .when(studyAccessService).requireAccess(study.getId(), authentication);
        assertThatThrownBy(() -> service.listStudyConfirmations(study.getId(), authentication))
                .isInstanceOf(org.springframework.security.access.AccessDeniedException.class);
        verifyNoInteractions(confirmationRepository);
    }

    @Test
    void listsNoConfirmationsAsEmptyList() {
        when(confirmationRepository.findAllByStudyId(study.getId())).thenReturn(List.of());
        assertThat(service.listStudyConfirmations(study.getId(), authentication)).isEmpty();
    }

    @Test
    void confirmsAttendanceForOwnAgendadaVisit() {
        when(userRepository.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(visitRepository.findById(visit.getId())).thenReturn(Optional.of(visit));
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), study.getId())).thenReturn(Optional.of(visit));
        when(confirmationRepository.existsByScheduledVisitId(visit.getId())).thenReturn(false);
        when(rescheduleRepository.existsByScheduledVisitIdAndStatus(visit.getId(), RescheduleRequestStatus.PENDENTE)).thenReturn(false);
        when(confirmationRepository.save(any())).thenAnswer(i -> {
            VisitConfirmation c = i.getArgument(0);
            c.setId(UUID.randomUUID());
            return c;
        });

        VisitConfirmationResponse response = service.confirmAttendance(
                visit.getId(), new VisitConfirmationRequest("  Estarei presente  "), participantUser.getEmail());

        assertThat(response.scheduledVisitId()).isEqualTo(visit.getId());
        assertThat(response.note()).isEqualTo("Estarei presente");
        assertThat(response.confirmedAt()).isEqualTo(NOW);
    }

    @Test
    void rejectsDuplicateConfirmation() {
        when(userRepository.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(visitRepository.findById(visit.getId())).thenReturn(Optional.of(visit));
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), study.getId())).thenReturn(Optional.of(visit));
        when(confirmationRepository.existsByScheduledVisitId(visit.getId())).thenReturn(true);

        assertThatThrownBy(() -> service.confirmAttendance(visit.getId(), null, participantUser.getEmail()))
                .isInstanceOf(ConflictException.class);
        verify(confirmationRepository, never()).save(any());
    }

    @Test
    void rejectsConfirmationWhenPendingRescheduleExists() {
        when(userRepository.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(visitRepository.findById(visit.getId())).thenReturn(Optional.of(visit));
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), study.getId())).thenReturn(Optional.of(visit));
        when(confirmationRepository.existsByScheduledVisitId(visit.getId())).thenReturn(false);
        when(rescheduleRepository.existsByScheduledVisitIdAndStatus(visit.getId(), RescheduleRequestStatus.PENDENTE)).thenReturn(true);

        assertThatThrownBy(() -> service.confirmAttendance(visit.getId(), null, participantUser.getEmail()))
                .isInstanceOf(ConflictException.class);
        verify(confirmationRepository, never()).save(any());
    }

    @Test
    void rejectsConfirmationWhenVisitBelongsToAnotherUser() {
        User otherUser = new User();
        otherUser.setId(UUID.randomUUID());
        participant.setUser(otherUser);

        when(userRepository.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(visitRepository.findById(visit.getId())).thenReturn(Optional.of(visit));

        assertThatThrownBy(() -> service.confirmAttendance(visit.getId(), null, participantUser.getEmail()))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void createsRescheduleRequestAndBlocksDuplicatePendingRequest() {
        when(userRepository.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(visitRepository.findById(visit.getId())).thenReturn(Optional.of(visit));
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), study.getId())).thenReturn(Optional.of(visit));
        when(rescheduleRepository.existsByScheduledVisitIdAndStatus(visit.getId(), RescheduleRequestStatus.PENDENTE))
                .thenReturn(false)
                .thenReturn(true);
        when(rescheduleRepository.save(any())).thenAnswer(i -> {
            VisitRescheduleRequest r = i.getArgument(0);
            r.setId(UUID.randomUUID());
            return r;
        });

        VisitRescheduleRequestResponse created = service.requestReschedule(
                visit.getId(), new VisitRescheduleRequestPayload(PROPOSED_DATE, "Viagem"), participantUser.getEmail());

        assertThat(created.status()).isEqualTo(RescheduleRequestStatus.PENDENTE);
        assertThat(created.proposedAt()).isEqualTo(PROPOSED_DATE);

        assertThatThrownBy(() -> service.requestReschedule(
                visit.getId(), new VisitRescheduleRequestPayload(PROPOSED_DATE, "Novo pedido"), participantUser.getEmail()))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void approvingRescheduleReusesScheduledVisitServiceAndClearsObsoleteConfirmation() {
        User coordinator = new User();
        coordinator.setId(UUID.randomUUID());
        coordinator.setEmail("coord@test.local");
        coordinator.setActive(true);

        VisitRescheduleRequest req = new VisitRescheduleRequest();
        req.setId(UUID.randomUUID());
        req.setScheduledVisit(visit);
        req.setRequestedBy(participantUser);
        req.setProposedAt(PROPOSED_DATE);
        req.setStatus(RescheduleRequestStatus.PENDENTE);

        when(authentication.getName()).thenReturn(coordinator.getEmail());
        when(userRepository.findByEmail(coordinator.getEmail())).thenReturn(Optional.of(coordinator));
        when(rescheduleRepository.findByIdAndStudyIdForUpdate(req.getId(), study.getId())).thenReturn(Optional.of(req));
        when(rescheduleRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        VisitRescheduleRequestResponse processed = service.processRescheduleRequest(
                study.getId(),
                req.getId(),
                new VisitRescheduleDecisionRequest(VisitRescheduleDecisionRequest.Decision.APROVAR, "Confirmado"),
                authentication);

        assertThat(processed.status()).isEqualTo(RescheduleRequestStatus.APROVADA);
        verify(studyAccessService).requireAccess(study.getId(), authentication);
        verify(scheduledVisitService).update(eq(study.getId()), eq(visit.getId()), any(ScheduledVisitRequest.class));
        verify(confirmationRepository).deleteByScheduledVisitId(visit.getId());
    }

    @Test
    void rejectingRescheduleDoesNotUpdateScheduledVisit() {
        User coordinator = new User();
        coordinator.setId(UUID.randomUUID());
        coordinator.setEmail("coord@test.local");
        coordinator.setActive(true);

        VisitRescheduleRequest req = new VisitRescheduleRequest();
        req.setId(UUID.randomUUID());
        req.setScheduledVisit(visit);
        req.setRequestedBy(participantUser);
        req.setProposedAt(PROPOSED_DATE);
        req.setStatus(RescheduleRequestStatus.PENDENTE);

        when(authentication.getName()).thenReturn(coordinator.getEmail());
        when(userRepository.findByEmail(coordinator.getEmail())).thenReturn(Optional.of(coordinator));
        when(rescheduleRepository.findByIdAndStudyIdForUpdate(req.getId(), study.getId())).thenReturn(Optional.of(req));
        when(rescheduleRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        VisitRescheduleRequestResponse processed = service.processRescheduleRequest(
                study.getId(),
                req.getId(),
                new VisitRescheduleDecisionRequest(VisitRescheduleDecisionRequest.Decision.REJEITAR, "Sem agenda"),
                authentication);

        assertThat(processed.status()).isEqualTo(RescheduleRequestStatus.REJEITADA);
        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void rejectsActionWhenVisitIsNotAgendada() {
        visit.setStatus(ScheduledVisitStatus.REALIZADA);
        when(userRepository.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(visitRepository.findById(visit.getId())).thenReturn(Optional.of(visit));
        when(visitRepository.findByIdAndStudyIdForUpdate(visit.getId(), study.getId())).thenReturn(Optional.of(visit));

        assertThatThrownBy(() -> service.confirmAttendance(visit.getId(), null, participantUser.getEmail()))
                .isInstanceOf(BusinessException.class);
    }

    @Test
    void listsMineFilteringByStudyId() {
        VisitRescheduleRequest req = new VisitRescheduleRequest();
        req.setId(UUID.randomUUID());
        req.setScheduledVisit(visit);
        req.setRequestedBy(participantUser);
        req.setProposedAt(PROPOSED_DATE);
        req.setStatus(RescheduleRequestStatus.PENDENTE);

        when(userRepository.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(rescheduleRepository.findAllByParticipantUserId(participantUser.getId())).thenReturn(List.of(req));

        assertThat(service.listMyRescheduleRequests(participantUser.getEmail(), study.getId())).hasSize(1);
        assertThat(service.listMyRescheduleRequests(participantUser.getEmail(), UUID.randomUUID())).isEmpty();
    }
}
