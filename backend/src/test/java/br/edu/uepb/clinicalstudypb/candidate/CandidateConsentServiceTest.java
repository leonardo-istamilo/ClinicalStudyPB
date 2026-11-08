package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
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
    @InjectMocks CandidateConsentService consentService;

    @Test
    void recordsConsentForCandidateInStudy() {
        UUID studyId = UUID.randomUUID();
        Candidate candidate = candidate(studyId);
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), studyId)).thenReturn(Optional.of(candidate));
        when(consentRepository.save(any(CandidateConsent.class)))
                .thenAnswer(invocation -> {
                    CandidateConsent consent = invocation.getArgument(0);
                    consent.onCreate();
                    return consent;
                });

        CandidateConsentResponse response = consentService.accept(studyId, candidate.getId());

        assertThat(response.studyId()).isEqualTo(studyId);
        assertThat(response.candidateId()).isEqualTo(candidate.getId());
        assertThat(response.acceptedAt()).isNotNull();
        verify(consentRepository).save(any(CandidateConsent.class));
    }

    @Test
    void rejectsCandidateNotFoundInStudy() {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(candidateRepository.findByIdAndStudyId(candidateId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> consentService.accept(studyId, candidateId))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(consentRepository, never()).save(any());
    }

    @Test
    void rejectsDuplicateConsent() {
        UUID studyId = UUID.randomUUID();
        Candidate candidate = candidate(studyId);
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), studyId)).thenReturn(Optional.of(candidate));
        when(consentRepository.existsByCandidateId(candidate.getId())).thenReturn(true);

        assertThatThrownBy(() -> consentService.accept(studyId, candidate.getId()))
                .isInstanceOf(ConflictException.class);
        verify(consentRepository, never()).save(any());
    }

    private Candidate candidate(UUID studyId) {
        Study study = new Study();
        study.setId(studyId);
        Candidate candidate = new Candidate();
        candidate.setId(UUID.randomUUID());
        candidate.setStudy(study);
        return candidate;
    }
}
