package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CandidateConsentServiceTest {

    @Mock CandidateRepository candidateRepository;
    @Mock CandidateConsentRepository consentRepository;
    @Mock UserRepository userRepository;
    @InjectMocks CandidateConsentService consentService;

    @Test
    void recordsConsentForCandidateInStudy() {
        UUID studyId = UUID.randomUUID();
        Candidate candidate = candidate(studyId);
        User coordinator = user();
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), studyId)).thenReturn(Optional.of(candidate));
        when(userRepository.findByEmail(coordinator.getEmail())).thenReturn(Optional.of(coordinator));
        when(consentRepository.save(any(CandidateConsent.class)))
                .thenAnswer(invocation -> {
                    CandidateConsent consent = invocation.getArgument(0);
                    consent.onCreate();
                    return consent;
                });

        CandidateConsentResponse response = consentService.accept(
                studyId, candidate.getId(), new CandidateConsentRequest(ConsentDecision.RECUSADO, "Recusa fictícia"),
                coordinator.getEmail());

        assertThat(response.studyId()).isEqualTo(studyId);
        assertThat(response.candidateId()).isEqualTo(candidate.getId());
        assertThat(response.decision()).isEqualTo(ConsentDecision.RECUSADO);
        assertThat(response.acceptedAt()).isNotNull();
        assertThat(response.registeredById()).isEqualTo(coordinator.getId());
        assertThat(response.note()).isEqualTo("Recusa fictícia");
        verify(consentRepository).save(any(CandidateConsent.class));
    }

    @Test
    void defaultsToAcceptanceWhenRequestBodyIsOmitted() {
        UUID studyId = UUID.randomUUID();
        Candidate candidate = candidate(studyId);
        User coordinator = user();
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), studyId)).thenReturn(Optional.of(candidate));
        when(userRepository.findByEmail(coordinator.getEmail())).thenReturn(Optional.of(coordinator));
        when(consentRepository.save(any(CandidateConsent.class)))
                .thenAnswer(invocation -> {
                    CandidateConsent consent = invocation.getArgument(0);
                    consent.onCreate();
                    return consent;
                });

        CandidateConsentResponse response = consentService.accept(
                studyId, candidate.getId(), null, coordinator.getEmail());

        assertThat(response.decision()).isEqualTo(ConsentDecision.ACEITO);
        assertThat(response.registeredById()).isEqualTo(coordinator.getId());
    }

    @Test
    void rejectsCandidateNotFoundInStudy() {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(candidateRepository.findByIdAndStudyId(candidateId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> consentService.accept(
                studyId, candidateId, new CandidateConsentRequest(ConsentDecision.ACEITO, null), "coordinator@test.local"))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(consentRepository, never()).save(any());
    }

    @Test
    void rejectsDuplicateConsent() {
        UUID studyId = UUID.randomUUID();
        Candidate candidate = candidate(studyId);
        User coordinator = user();
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), studyId)).thenReturn(Optional.of(candidate));
        when(consentRepository.existsByCandidateId(candidate.getId())).thenReturn(true);

        assertThatThrownBy(() -> consentService.accept(
                studyId, candidate.getId(), new CandidateConsentRequest(ConsentDecision.ACEITO, null),
                coordinator.getEmail()))
                .isInstanceOf(ConflictException.class);
        verify(consentRepository, never()).save(any());
    }

    @Test
    void getReturnsRegisteredConsent() {
        UUID studyId = UUID.randomUUID();
        Candidate candidate = candidate(studyId);
        CandidateConsent consent = new CandidateConsent();
        consent.setId(UUID.randomUUID());
        consent.setCandidate(candidate);
        consent.setDecision(ConsentDecision.ACEITO);
        consent.onCreate();
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), studyId)).thenReturn(Optional.of(candidate));
        when(consentRepository.findByCandidateId(candidate.getId())).thenReturn(Optional.of(consent));

        CandidateConsentResponse response = consentService.get(studyId, candidate.getId());

        assertThat(response.id()).isEqualTo(consent.getId());
        assertThat(response.studyId()).isEqualTo(studyId);
        assertThat(response.candidateId()).isEqualTo(candidate.getId());
        assertThat(response.decision()).isEqualTo(ConsentDecision.ACEITO);
        assertThat(response.acceptedAt()).isNotNull();
    }

    @Test
    void getRejectsCandidateNotFoundInStudy() {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(candidateRepository.findByIdAndStudyId(candidateId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> consentService.get(studyId, candidateId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Candidato não encontrado");
        verify(consentRepository, never()).findByCandidateId(any());
    }

    @Test
    void getRejectsCandidateWithoutConsent() {
        UUID studyId = UUID.randomUUID();
        Candidate candidate = candidate(studyId);
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), studyId)).thenReturn(Optional.of(candidate));
        when(consentRepository.findByCandidateId(candidate.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> consentService.get(studyId, candidate.getId()))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("O candidato ainda não possui consentimento registrado");
    }

    private Candidate candidate(UUID studyId) {
        Study study = new Study();
        study.setId(studyId);
        Candidate candidate = new Candidate();
        candidate.setId(UUID.randomUUID());
        candidate.setStudy(study);
        return candidate;
    }

    private User user() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("coordinator@test.local");
        user.setRole(Role.COORDENADOR);
        user.setActive(true);
        return user;
    }
}
