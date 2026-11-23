package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** RF17: vínculo entre o usuário PARTICIPANTE e o participante incluído. */
@ExtendWith(MockitoExtension.class)
class IncludedParticipantLinkServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock CandidateRepository candidateRepository;
    @Mock CandidateEvaluationRepository evaluationRepository;
    @Mock CandidateConsentRepository consentRepository;
    @Mock IncludedParticipantRepository participantRepository;
    @Mock UserRepository userRepository;
    @InjectMocks IncludedParticipantService service;

    private Study study;
    private IncludedParticipant participant;
    private User user;

    @BeforeEach
    void setUp() {
        study = new Study();
        study.setId(UUID.randomUUID());
        Candidate candidate = new Candidate();
        candidate.setId(UUID.randomUUID());
        candidate.setStudy(study);
        participant = new IncludedParticipant();
        participant.setId(UUID.randomUUID());
        participant.setStudy(study);
        participant.setCandidate(candidate);
        participant.setIncludedAt(Instant.parse("2026-11-08T10:00:00Z"));
        user = TestData.user(Role.PARTICIPANTE, true);
    }

    private void stubParticipant() {
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.of(participant));
    }

    private void stubUser() {
        when(userRepository.findById(user.getId())).thenReturn(Optional.of(user));
    }

    @Test
    void linksActiveParticipantUserToIncludedParticipant() {
        stubParticipant();
        stubUser();
        when(participantRepository.existsByStudyIdAndUserId(study.getId(), user.getId())).thenReturn(false);
        when(participantRepository.save(participant)).thenReturn(participant);

        IncludedParticipantResponse response = service.linkUser(study.getId(), participant.getId(), user.getId());

        assertThat(response.id()).isEqualTo(participant.getId());
        assertThat(response.userId()).isEqualTo(user.getId());
        assertThat(participant.getUser()).isSameAs(user);
        verify(participantRepository).save(participant);
    }

    @Test
    void repeatingTheSameLinkIsIdempotent() {
        participant.setUser(user);
        stubParticipant();
        stubUser();

        IncludedParticipantResponse response = service.linkUser(study.getId(), participant.getId(), user.getId());

        assertThat(response.userId()).isEqualTo(user.getId());
        verify(participantRepository, never()).save(any());
    }

    @Test
    void rejectsParticipantFromAnotherStudy() {
        when(participantRepository.findByIdAndStudyIdForUpdate(participant.getId(), study.getId()))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.linkUser(study.getId(), participant.getId(), user.getId()))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Participante não incluído neste estudo");
        verify(participantRepository, never()).save(any());
    }

    @Test
    void rejectsUnknownUser() {
        stubParticipant();
        when(userRepository.findById(user.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.linkUser(study.getId(), participant.getId(), user.getId()))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Usuário não encontrado");
        verify(participantRepository, never()).save(any());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR", "COORDENADOR"})
    void rejectsUsersWithoutParticipantRole(Role role) {
        user = TestData.user(role, true);
        stubParticipant();
        stubUser();

        assertThatThrownBy(() -> service.linkUser(study.getId(), participant.getId(), user.getId()))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("PARTICIPANTE");
        assertThat(participant.getUser()).isNull();
        verify(participantRepository, never()).save(any());
    }

    @Test
    void rejectsInactiveUser() {
        user = TestData.user(Role.PARTICIPANTE, false);
        stubParticipant();
        stubUser();

        assertThatThrownBy(() -> service.linkUser(study.getId(), participant.getId(), user.getId()))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("inativo");
        verify(participantRepository, never()).save(any());
    }

    @Test
    void rejectsWithdrawnParticipant() {
        participant.setWithdrawnAt(Instant.parse("2026-11-10T10:00:00Z"));
        stubParticipant();
        stubUser();

        assertThatThrownBy(() -> service.linkUser(study.getId(), participant.getId(), user.getId()))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("retirado");
        verify(participantRepository, never()).save(any());
    }

    @Test
    void rejectsParticipantAlreadyLinkedToAnotherUser() {
        participant.setUser(TestData.user(Role.PARTICIPANTE, true));
        stubParticipant();
        stubUser();

        assertThatThrownBy(() -> service.linkUser(study.getId(), participant.getId(), user.getId()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("outro usuário");
        assertThat(participant.getUser()).isNotSameAs(user);
        verify(participantRepository, never()).save(any());
    }

    @Test
    void rejectsUserAlreadyLinkedToAnotherParticipantOfTheStudy() {
        stubParticipant();
        stubUser();
        when(participantRepository.existsByStudyIdAndUserId(study.getId(), user.getId())).thenReturn(true);

        assertThatThrownBy(() -> service.linkUser(study.getId(), participant.getId(), user.getId()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("outro participante");
        assertThat(participant.getUser()).isNull();
        verify(participantRepository, never()).save(any());
    }
}
