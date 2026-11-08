package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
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
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class IncludedParticipantServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock CandidateRepository candidateRepository;
    @Mock CandidateEvaluationRepository evaluationRepository;
    @Mock CandidateConsentRepository consentRepository;
    @Mock IncludedParticipantRepository includedParticipantRepository;
    @InjectMocks IncludedParticipantService includedParticipantService;

    private Study study;
    private Candidate candidate;
    private CandidateEvaluation evaluation;

    private void setUpEntities() {
        study = new Study();
        study.setId(UUID.randomUUID());
        study.setParticipantLimit(2);

        candidate = new Candidate();
        candidate.setId(UUID.randomUUID());
        candidate.setStudy(study);

        evaluation = new CandidateEvaluation();
        evaluation.setId(UUID.randomUUID());
        evaluation.setCandidate(candidate);
        evaluation.setResult(EligibilityResult.ELEGIVEL);
        evaluation.setEvaluatedAt(Instant.parse("2026-11-08T10:00:00Z"));
    }

    private void stubStudyAndCandidate() {
        when(studyRepository.findByIdForUpdate(study.getId())).thenReturn(Optional.of(study));
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), study.getId()))
                .thenReturn(Optional.of(candidate));
    }

    private void stubEligibilityAndConsent() {
        when(evaluationRepository.findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(candidate.getId()))
                .thenReturn(Optional.of(evaluation));
        when(consentRepository.existsByCandidateIdAndDecision(candidate.getId(), ConsentDecision.ACEITO))
                .thenReturn(true);
    }

    private void stubNoDuplicate() {
        when(includedParticipantRepository.existsByStudyIdAndCandidateId(study.getId(), candidate.getId()))
                .thenReturn(false);
    }

    private void stubSave() {
        when(includedParticipantRepository.save(any(IncludedParticipant.class)))
                .thenAnswer(invocation -> {
                    IncludedParticipant participant = invocation.getArgument(0);
                    participant.onCreate();
                    return participant;
                });
    }

    @Test
    void includesWhenEligibleConsentedAndThereIsCapacity() {
        setUpEntities();
        stubStudyAndCandidate();
        stubNoDuplicate();
        stubEligibilityAndConsent();
        when(includedParticipantRepository.countByStudyId(study.getId())).thenReturn(1L);
        stubSave();

        IncludedParticipantResponse response = includedParticipantService.include(study.getId(), candidate.getId());

        assertThat(response.studyId()).isEqualTo(study.getId());
        assertThat(response.candidateId()).isEqualTo(candidate.getId());
        assertThat(response.includedAt()).isNotNull();
        verify(studyRepository).findByIdForUpdate(study.getId());
        verify(includedParticipantRepository).save(any(IncludedParticipant.class));
    }

    @Test
    void rejectsMissingStudy() {
        setUpEntities();
        UUID studyId = UUID.randomUUID();
        when(studyRepository.findByIdForUpdate(studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> includedParticipantService.include(studyId, candidate.getId()))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(candidateRepository, never()).findByIdAndStudyId(any(), any());
        verify(includedParticipantRepository, never()).save(any());
    }

    @Test
    void rejectsCandidateFromAnotherStudy() {
        setUpEntities();
        when(studyRepository.findByIdForUpdate(study.getId())).thenReturn(Optional.of(study));
        when(candidateRepository.findByIdAndStudyId(candidate.getId(), study.getId())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> includedParticipantService.include(study.getId(), candidate.getId()))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(includedParticipantRepository, never()).save(any());
    }

    @Test
    void rejectsCandidateWithoutEligibilityEvaluation() {
        setUpEntities();
        stubStudyAndCandidate();
        stubNoDuplicate();
        when(evaluationRepository.findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(candidate.getId()))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> includedParticipantService.include(study.getId(), candidate.getId()))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("não possui avaliação");
        verify(includedParticipantRepository, never()).save(any());
    }

    @Test
    void rejectsCandidateWhoseLatestEvaluationIsNotEligible() {
        setUpEntities();
        evaluation.setResult(EligibilityResult.INELEGIVEL);
        stubStudyAndCandidate();
        stubNoDuplicate();
        when(evaluationRepository.findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(candidate.getId()))
                .thenReturn(Optional.of(evaluation));

        assertThatThrownBy(() -> includedParticipantService.include(study.getId(), candidate.getId()))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("não é ELEGIVEL");
        verify(consentRepository, never()).existsByCandidateIdAndDecision(any(), any());
        verify(includedParticipantRepository, never()).save(any());
    }

    @Test
    void rejectsCandidateWithoutAcceptedConsent() {
        setUpEntities();
        stubStudyAndCandidate();
        stubNoDuplicate();
        when(evaluationRepository.findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(candidate.getId()))
                .thenReturn(Optional.of(evaluation));
        when(consentRepository.existsByCandidateIdAndDecision(candidate.getId(), ConsentDecision.ACEITO))
                .thenReturn(false);

        assertThatThrownBy(() -> includedParticipantService.include(study.getId(), candidate.getId()))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("consentimento aceito");
        verify(includedParticipantRepository, never()).save(any());
    }

    @Test
    void rejectsDuplicateInclusion() {
        setUpEntities();
        stubStudyAndCandidate();
        when(includedParticipantRepository.existsByStudyIdAndCandidateId(study.getId(), candidate.getId()))
                .thenReturn(true);

        assertThatThrownBy(() -> includedParticipantService.include(study.getId(), candidate.getId()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("já está incluído");
        verify(evaluationRepository, never()).findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(any());
        verify(includedParticipantRepository, never()).save(any());
    }

    @Test
    void rejectsWhenParticipantLimitHasBeenReached() {
        setUpEntities();
        stubStudyAndCandidate();
        stubNoDuplicate();
        stubEligibilityAndConsent();
        when(includedParticipantRepository.countByStudyId(study.getId())).thenReturn(2L);

        assertThatThrownBy(() -> includedParticipantService.include(study.getId(), candidate.getId()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("limite");
        verify(includedParticipantRepository, never()).save(any());
    }

    @Test
    void listsParticipantsOfStudyInRepositoryOrder() {
        setUpEntities();
        Candidate other = new Candidate();
        other.setId(UUID.randomUUID());
        other.setStudy(study);
        IncludedParticipant first = includedAt(candidate, "2026-11-08T10:00:00Z");
        IncludedParticipant second = includedAt(other, "2026-11-08T11:00:00Z");
        when(studyRepository.existsById(study.getId())).thenReturn(true);
        when(includedParticipantRepository.findByStudyIdOrderByIncludedAtAscIdAsc(study.getId()))
                .thenReturn(List.of(first, second));

        List<IncludedParticipantResponse> response = includedParticipantService.listByStudy(study.getId());

        assertThat(response).extracting(IncludedParticipantResponse::candidateId)
                .containsExactly(candidate.getId(), other.getId());
        assertThat(response).extracting(IncludedParticipantResponse::studyId)
                .containsOnly(study.getId());
        assertThat(response.get(0).includedAt()).isEqualTo(Instant.parse("2026-11-08T10:00:00Z"));
    }

    @Test
    void listsNothingWhenStudyHasNoInclusions() {
        setUpEntities();
        when(studyRepository.existsById(study.getId())).thenReturn(true);
        when(includedParticipantRepository.findByStudyIdOrderByIncludedAtAscIdAsc(study.getId()))
                .thenReturn(List.of());

        assertThat(includedParticipantService.listByStudy(study.getId())).isEmpty();
    }

    @Test
    void listRejectsMissingStudy() {
        UUID studyId = UUID.randomUUID();
        when(studyRepository.existsById(studyId)).thenReturn(false);

        assertThatThrownBy(() -> includedParticipantService.listByStudy(studyId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Estudo não encontrado");
        verify(includedParticipantRepository, never()).findByStudyIdOrderByIncludedAtAscIdAsc(any());
    }

    private IncludedParticipant includedAt(Candidate participantCandidate, String includedAt) {
        IncludedParticipant participant = new IncludedParticipant();
        participant.setId(UUID.randomUUID());
        participant.setStudy(study);
        participant.setCandidate(participantCandidate);
        participant.setIncludedAt(Instant.parse(includedAt));
        return participant;
    }
}
