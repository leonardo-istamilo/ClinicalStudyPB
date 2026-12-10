package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.user.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ParticipantWithdrawalRequestServiceTest {
    @Mock IncludedParticipantRepository participants;
    @Mock ParticipantWithdrawalRequestRepository requests;
    @Mock UserRepository users;
    @Mock ParticipantWithdrawalService withdrawalService;
    @Mock StudyAccessService access;
    private ParticipantWithdrawalRequestService service;
    private final UUID studyId = UUID.randomUUID();
    private final UUID participantId = UUID.randomUUID();
    private User participantUser;
    private IncludedParticipant included;

    @BeforeEach void setUp() {
        service = new ParticipantWithdrawalRequestService(participants, requests, users, withdrawalService, access,
                Clock.fixed(Instant.parse("2026-11-27T12:00:00Z"), ZoneOffset.UTC));
        participantUser = new User();
        participantUser.setId(UUID.randomUUID());
        participantUser.setEmail("participant@example.test");
        participantUser.setActive(true);
        Study study = new Study(); study.setId(studyId);
        Candidate candidate = new Candidate(); candidate.setCode("CAND-001");
        included = new IncludedParticipant(); included.setId(participantId); included.setStudy(study);
        included.setCandidate(candidate); included.setUser(participantUser);
    }

    @Test void participantCanCreateARequestOnlyForTheirOwnStudyLink() {
        when(users.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(participants.findByStudyIdAndUserIdForUpdate(studyId, participantUser.getId())).thenReturn(Optional.of(included));
        when(requests.findByParticipantIdAndStatus(participantId, WithdrawalRequestStatus.PENDENTE))
                .thenReturn(Optional.empty());
        when(requests.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        ParticipantWithdrawalRequestResponse result = service.request(studyId,
                new ParticipantWithdrawalRequestPayload("  Decisão pessoal  "), participantUser.getEmail());

        assertThat(result.status()).isEqualTo(WithdrawalRequestStatus.PENDENTE);
        assertThat(result.reason()).isEqualTo("Decisão pessoal");
        assertThat(result.participantId()).isEqualTo(participantId);
    }

    @Test void preventsCreatingAnotherPendingRequestForTheSameParticipant() {
        when(users.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(participants.findByStudyIdAndUserIdForUpdate(studyId, participantUser.getId())).thenReturn(Optional.of(included));
        when(requests.findByParticipantIdAndStatus(participantId, WithdrawalRequestStatus.PENDENTE))
                .thenReturn(Optional.of(new ParticipantWithdrawalRequest()));

        assertThatThrownBy(() -> service.request(studyId, null, participantUser.getEmail()))
                .isInstanceOf(ConflictException.class);
        verify(requests, never()).save(any());
    }

    @Test void preventsRequestAfterWithdrawal() {
        included.setWithdrawnAt(Instant.parse("2026-11-26T12:00:00Z"));
        when(users.findByEmail(participantUser.getEmail())).thenReturn(Optional.of(participantUser));
        when(participants.findByStudyIdAndUserIdForUpdate(studyId, participantUser.getId())).thenReturn(Optional.of(included));

        assertThatThrownBy(() -> service.request(studyId, null, participantUser.getEmail()))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Participante já foi retirado do estudo");
        verifyNoInteractions(requests);
    }
}
