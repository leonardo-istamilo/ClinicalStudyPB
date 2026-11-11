package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.criteria.CriterionType;
import br.edu.uepb.clinicalstudypb.criteria.StudyCriterion;
import br.edu.uepb.clinicalstudypb.criteria.StudyCriterionRepository;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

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
@MockitoSettings(strictness = Strictness.LENIENT)
class EligibilityEvaluationServiceTest {

    @Mock CandidateRepository candidateRepository;
    @Mock StudyCriterionRepository criterionRepository;
    @Mock CandidateEvaluationRepository evaluationRepository;
    @Mock CandidateCriterionResponseRepository responseRepository;
    @InjectMocks EligibilityEvaluationService evaluationService;

    private final UUID studyId = UUID.randomUUID();
    private final UUID candidateId = UUID.randomUUID();
    private final UUID inclusionId = UUID.randomUUID();
    private final UUID exclusionId = UUID.randomUUID();
    private Candidate candidate;
    private StudyCriterion inclusion;
    private StudyCriterion exclusion;

    @BeforeEach
    void setUp() {
        Study study = new Study();
        study.setId(studyId);
        candidate = new Candidate();
        candidate.setId(candidateId);
        candidate.setStudy(study);
        inclusion = criterion(inclusionId, study, CriterionType.INCLUSAO, 1);
        exclusion = criterion(exclusionId, study, CriterionType.EXCLUSAO, 1);
        when(candidateRepository.findByIdAndStudyId(candidateId, studyId)).thenReturn(Optional.of(candidate));
        when(criterionRepository.findByStudyIdOrderByTypeAscDisplayOrderAsc(studyId))
                .thenReturn(List.of(inclusion, exclusion));
        when(evaluationRepository.save(any(CandidateEvaluation.class))).thenAnswer(invocation -> {
            CandidateEvaluation evaluation = invocation.getArgument(0);
            evaluation.setId(UUID.randomUUID());
            evaluation.setEvaluatedAt(Instant.parse("2026-11-07T12:00:00Z"));
            return evaluation;
        });
        when(responseRepository.saveAll(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void createCalculatesEligibleWhenAllInclusionCriteriaAreMetAndExclusionsAreNot() {
        EvaluationResponse response = evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE),
                new EvaluationAnswerRequest(exclusionId, CriterionAnswer.NAO_ATENDE)));

        assertThat(response.result()).isEqualTo(EligibilityResult.ELEGIVEL);
        assertThat(response.answers()).hasSize(2);
        assertThat(response.candidateId()).isEqualTo(candidateId);

        verify(responseRepository).saveAll(any());
        verify(evaluationRepository).save(any(CandidateEvaluation.class));
    }

    @Test
    void createCalculatesIneligibleWhenAnInclusionCriterionIsNotMet() {
        EvaluationResponse response = evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.NAO_ATENDE),
                new EvaluationAnswerRequest(exclusionId, CriterionAnswer.NAO_ATENDE)));

        assertThat(response.result()).isEqualTo(EligibilityResult.INELEGIVEL);
    }

    @Test
    void createCalculatesIneligibleWhenAnExclusionCriterionIsMet() {
        EvaluationResponse response = evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE),
                new EvaluationAnswerRequest(exclusionId, CriterionAnswer.ATENDE)));

        assertThat(response.result()).isEqualTo(EligibilityResult.INELEGIVEL);
    }

    @Test
    void createCalculatesPendingWhenAResponseIsPending() {
        EvaluationResponse response = evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE),
                new EvaluationAnswerRequest(exclusionId, CriterionAnswer.PENDENTE)));

        assertThat(response.result()).isEqualTo(EligibilityResult.PENDENTE);
        assertThat(response.answers()).extracting(EvaluationAnswerResponse::answer)
                .contains(CriterionAnswer.PENDENTE);
    }

    @Test
    void ineligibleResultTakesPrecedenceOverPendingResponses() {
        EvaluationResponse response = evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.NAO_ATENDE),
                new EvaluationAnswerRequest(exclusionId, CriterionAnswer.PENDENTE)));

        assertThat(response.result()).isEqualTo(EligibilityResult.INELEGIVEL);
    }

    @Test
    void createRejectsCriteriaFromAnotherStudy() {
        UUID foreignCriterionId = UUID.randomUUID();

        assertThatThrownBy(() -> evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE),
                new EvaluationAnswerRequest(foreignCriterionId, CriterionAnswer.NAO_ATENDE))))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("cada critério do estudo");

        verify(evaluationRepository, never()).save(any());
        verify(responseRepository, never()).saveAll(any());
    }

    @Test
    void createRejectsMissingCriterionResponse() {
        assertThatThrownBy(() -> evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE))))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("cada critério do estudo");
        verify(evaluationRepository, never()).save(any());
    }

    @Test
    void createRejectsDuplicateAnswers() {
        assertThatThrownBy(() -> evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE),
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.NAO_ATENDE))))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("duplicadas");
        verify(evaluationRepository, never()).save(any());
    }

    @Test
    void createRejectsStudyWithoutCriteria() {
        when(criterionRepository.findByStudyIdOrderByTypeAscDisplayOrderAsc(studyId)).thenReturn(List.of());

        assertThatThrownBy(() -> evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE))))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("não possui critérios");
        verify(evaluationRepository, never()).save(any());
    }

    @Test
    void createRejectsCandidateOutsideStudy() {
        when(candidateRepository.findByIdAndStudyId(candidateId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> evaluationService.create(studyId, candidateId, request(
                new EvaluationAnswerRequest(inclusionId, CriterionAnswer.ATENDE))))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Candidato");
        verify(criterionRepository, never()).findByStudyIdOrderByTypeAscDisplayOrderAsc(any());
    }

    private StudyCriterion criterion(UUID id, Study study, CriterionType type, int order) {
        StudyCriterion criterion = new StudyCriterion();
        criterion.setId(id);
        criterion.setStudy(study);
        criterion.setType(type);
        criterion.setDescription("Critério " + type);
        criterion.setDisplayOrder(order);
        return criterion;
    }

    private EvaluationRequest request(EvaluationAnswerRequest... answers) {
        return new EvaluationRequest(List.of(answers));
    }
}
