package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.criteria.CriterionType;
import br.edu.uepb.clinicalstudypb.criteria.StudyCriterion;
import br.edu.uepb.clinicalstudypb.criteria.StudyCriterionRepository;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class EligibilityEvaluationService {

    private final CandidateRepository candidateRepository;
    private final StudyCriterionRepository criterionRepository;
    private final CandidateEvaluationRepository evaluationRepository;
    private final CandidateCriterionResponseRepository responseRepository;

    public EligibilityEvaluationService(
            CandidateRepository candidateRepository,
            StudyCriterionRepository criterionRepository,
            CandidateEvaluationRepository evaluationRepository,
            CandidateCriterionResponseRepository responseRepository) {
        this.candidateRepository = candidateRepository;
        this.criterionRepository = criterionRepository;
        this.evaluationRepository = evaluationRepository;
        this.responseRepository = responseRepository;
    }

    @Transactional
    public EvaluationResponse create(UUID studyId, UUID candidateId, EvaluationRequest request) {
        Candidate candidate = candidateRepository.findByIdAndStudyId(candidateId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidato não encontrado"));
        List<StudyCriterion> criteria = criterionRepository.findByStudyIdOrderByTypeAscDisplayOrderAsc(studyId);
        if (criteria.isEmpty()) {
            throw new BusinessException("O estudo não possui critérios de elegibilidade");
        }

        Map<UUID, CriterionAnswer> answers = indexAnswers(request.answers());
        if (answers.size() != criteria.size()
                || criteria.stream().anyMatch(criterion -> !answers.containsKey(criterion.getId()))) {
            throw new BusinessException("Informe exatamente uma resposta para cada critério do estudo");
        }

        EligibilityResult result = calculateResult(criteria, answers);
        CandidateEvaluation evaluation = new CandidateEvaluation();
        evaluation.setCandidate(candidate);
        evaluation.setResult(result);
        CandidateEvaluation savedEvaluation = evaluationRepository.save(evaluation);

        List<CandidateCriterionResponse> responses = criteria.stream()
                .map(criterion -> response(savedEvaluation, criterion, answers.get(criterion.getId())))
                .toList();
        responses = responseRepository.saveAll(responses);
        return EvaluationResponse.from(savedEvaluation, responses);
    }

    @Transactional(readOnly = true)
    public List<EvaluationResponse> list(UUID studyId, UUID candidateId) {
        requireCandidate(studyId, candidateId);
        return evaluationRepository.findByCandidateIdOrderByEvaluatedAtDesc(candidateId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public EvaluationResponse get(UUID studyId, UUID candidateId, UUID evaluationId) {
        requireCandidate(studyId, candidateId);
        CandidateEvaluation evaluation = evaluationRepository.findByIdAndCandidateId(evaluationId, candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Avaliação não encontrada"));
        return toResponse(evaluation);
    }

    private Candidate requireCandidate(UUID studyId, UUID candidateId) {
        return candidateRepository.findByIdAndStudyId(candidateId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidato não encontrado"));
    }

    private Map<UUID, CriterionAnswer> indexAnswers(List<EvaluationAnswerRequest> requestedAnswers) {
        Map<UUID, CriterionAnswer> answers = new HashMap<>();
        Set<UUID> duplicateIds = new HashSet<>();
        for (EvaluationAnswerRequest answer : requestedAnswers) {
            if (answers.putIfAbsent(answer.criterionId(), answer.answer()) != null) {
                duplicateIds.add(answer.criterionId());
            }
        }
        if (!duplicateIds.isEmpty()) {
            throw new BusinessException("Não informe respostas duplicadas para o mesmo critério");
        }
        return answers;
    }

    private EligibilityResult calculateResult(List<StudyCriterion> criteria, Map<UUID, CriterionAnswer> answers) {
        boolean ineligible = criteria.stream().anyMatch(criterion -> {
            CriterionAnswer answer = answers.get(criterion.getId());
            return (criterion.getType() == CriterionType.INCLUSAO && answer == CriterionAnswer.NAO_ATENDE)
                    || (criterion.getType() == CriterionType.EXCLUSAO && answer == CriterionAnswer.ATENDE);
        });
        if (ineligible) {
            return EligibilityResult.INELEGIVEL;
        }
        boolean pending = answers.values().stream().anyMatch(answer -> answer == CriterionAnswer.PENDENTE);
        return pending ? EligibilityResult.PENDENTE : EligibilityResult.ELEGIVEL;
    }

    private CandidateCriterionResponse response(
            CandidateEvaluation evaluation, StudyCriterion criterion, CriterionAnswer answer) {
        CandidateCriterionResponse response = new CandidateCriterionResponse();
        response.setEvaluation(evaluation);
        response.setCriterion(criterion);
        response.setAnswer(answer);
        return response;
    }

    private EvaluationResponse toResponse(CandidateEvaluation evaluation) {
        return EvaluationResponse.from(evaluation, responseRepository.findByEvaluationId(evaluation.getId()));
    }
}
