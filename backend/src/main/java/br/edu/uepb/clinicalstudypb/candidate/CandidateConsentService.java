package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.StudyStatus;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class CandidateConsentService {

    private final CandidateRepository candidateRepository;
    private final CandidateConsentRepository consentRepository;
    private final UserRepository userRepository;

    public CandidateConsentService(
            CandidateRepository candidateRepository,
            CandidateConsentRepository consentRepository,
            UserRepository userRepository) {
        this.candidateRepository = candidateRepository;
        this.consentRepository = consentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CandidateConsentResponse accept(
            UUID studyId, UUID candidateId, CandidateConsentRequest request, String registeredByEmail) {
        Candidate candidate = candidateRepository.findByIdAndStudyId(candidateId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidato não encontrado"));
        if (candidate.getStatus() != CandidateStatus.CADASTRADO) {
            throw new BusinessException("O candidato deve estar com status CADASTRADO para registrar consentimento");
        }
        if (candidate.getStudy().getStatus() != StudyStatus.RECRUTAMENTO) {
            throw new BusinessException("O estudo deve estar em RECRUTAMENTO para registrar consentimento");
        }
        if (consentRepository.existsByCandidateId(candidateId)) {
            throw new ConflictException("O consentimento deste candidato já foi registrado");
        }
        User registeredBy = userRepository.findByEmail(registeredByEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));

        CandidateConsent consent = new CandidateConsent();
        consent.setCandidate(candidate);
        consent.setDecision(request == null ? ConsentDecision.ACEITO : request.decision());
        consent.setNote(request == null ? null : request.note());
        consent.setRegisteredBy(registeredBy);
        return CandidateConsentResponse.from(consentRepository.save(consent));
    }

    /** Consulta o consentimento já registrado, para recuperar o estado após recarregar a aplicação. */
    @Transactional(readOnly = true)
    public CandidateConsentResponse get(UUID studyId, UUID candidateId) {
        candidateRepository.findByIdAndStudyId(candidateId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidato não encontrado"));
        CandidateConsent consent = consentRepository.findByCandidateId(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("O candidato ainda não possui consentimento registrado"));
        return CandidateConsentResponse.from(consent);
    }
}
