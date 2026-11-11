package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class IncludedParticipantService {

    private final StudyRepository studyRepository;
    private final CandidateRepository candidateRepository;
    private final CandidateEvaluationRepository evaluationRepository;
    private final CandidateConsentRepository consentRepository;
    private final IncludedParticipantRepository includedParticipantRepository;

    public IncludedParticipantService(
            StudyRepository studyRepository,
            CandidateRepository candidateRepository,
            CandidateEvaluationRepository evaluationRepository,
            CandidateConsentRepository consentRepository,
            IncludedParticipantRepository includedParticipantRepository) {
        this.studyRepository = studyRepository;
        this.candidateRepository = candidateRepository;
        this.evaluationRepository = evaluationRepository;
        this.consentRepository = consentRepository;
        this.includedParticipantRepository = includedParticipantRepository;
    }

    @Transactional
    public IncludedParticipantResponse include(UUID studyId, UUID candidateId) {
        Study study = studyRepository.findByIdForUpdate(studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));
        Candidate candidate = candidateRepository.findByIdAndStudyId(candidateId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidato não encontrado"));

        if (includedParticipantRepository.existsByStudyIdAndCandidateId(studyId, candidateId)) {
            throw new ConflictException("O candidato já está incluído neste estudo");
        }

        CandidateEvaluation latestEvaluation = evaluationRepository
                .findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(candidateId)
                .orElseThrow(() -> new BusinessException("O candidato não possui avaliação de elegibilidade"));
        if (latestEvaluation.getResult() != EligibilityResult.ELEGIVEL) {
            throw new BusinessException("A avaliação mais recente do candidato não é ELEGIVEL");
        }
        if (!consentRepository.existsByCandidateIdAndDecision(candidateId, ConsentDecision.ACEITO)) {
            throw new BusinessException("O candidato não possui consentimento aceito");
        }
        if (includedParticipantRepository.countByStudyId(studyId) >= study.getParticipantLimit()) {
            throw new ConflictException("O limite de participantes do estudo foi atingido");
        }

        IncludedParticipant participant = new IncludedParticipant();
        participant.setStudy(study);
        participant.setCandidate(candidate);
        return IncludedParticipantResponse.from(includedParticipantRepository.save(participant));
    }

    /** Lista os participantes incluídos no estudo, do mais antigo para o mais recente. */
    @Transactional(readOnly = true)
    public List<IncludedParticipantResponse> listByStudy(UUID studyId) {
        if (!studyRepository.existsById(studyId)) {
            throw new ResourceNotFoundException("Estudo não encontrado");
        }
        return includedParticipantRepository.findByStudyIdOrderByIncludedAtAscIdAsc(studyId).stream()
                .map(IncludedParticipantResponse::from)
                .toList();
    }
}
