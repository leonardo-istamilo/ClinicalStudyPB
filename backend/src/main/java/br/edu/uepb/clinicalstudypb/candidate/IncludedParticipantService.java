package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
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
    private final UserRepository userRepository;

    public IncludedParticipantService(
            StudyRepository studyRepository,
            CandidateRepository candidateRepository,
            CandidateEvaluationRepository evaluationRepository,
            CandidateConsentRepository consentRepository,
            IncludedParticipantRepository includedParticipantRepository,
            UserRepository userRepository) {
        this.studyRepository = studyRepository;
        this.candidateRepository = candidateRepository;
        this.evaluationRepository = evaluationRepository;
        this.consentRepository = consentRepository;
        this.includedParticipantRepository = includedParticipantRepository;
        this.userRepository = userRepository;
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

    /**
     * Vincula um usuário PARTICIPANTE ativo ao participante incluído (RF17).
     * <ul>
     *   <li>404: participante fora do estudo ou usuário inexistente;</li>
     *   <li>422: usuário inativo ou sem perfil PARTICIPANTE, ou participante já retirado;</li>
     *   <li>409: participante já vinculado a outro usuário, ou usuário já vinculado a outro
     *       participante do mesmo estudo.</li>
     * </ul>
     * Repetir o mesmo vínculo é idempotente. O participante é bloqueado durante a operação.
     */
    @Transactional
    public IncludedParticipantResponse linkUser(UUID studyId, UUID participantId, UUID userId) {
        IncludedParticipant participant = includedParticipantRepository
                .findByIdAndStudyIdForUpdate(participantId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Participante não incluído neste estudo"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        if (user.getRole() != Role.PARTICIPANTE) {
            throw new BusinessException("Somente usuários com perfil PARTICIPANTE podem ser vinculados");
        }
        if (!user.isActive()) {
            throw new BusinessException("O usuário está inativo e não pode ser vinculado");
        }
        if (participant.isWithdrawn()) {
            throw new BusinessException("O participante foi retirado do estudo e não pode receber vínculo");
        }
        if (participant.getUser() != null) {
            if (participant.getUser().getId().equals(user.getId())) {
                return IncludedParticipantResponse.from(participant);
            }
            throw new ConflictException("O participante já está vinculado a outro usuário");
        }
        if (includedParticipantRepository.existsByStudyIdAndUserId(studyId, user.getId())) {
            throw new ConflictException("O usuário já está vinculado a outro participante deste estudo");
        }
        participant.setUser(user);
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
