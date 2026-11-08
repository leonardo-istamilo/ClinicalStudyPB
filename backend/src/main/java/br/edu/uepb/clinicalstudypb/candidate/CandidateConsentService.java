package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class CandidateConsentService {

    private final CandidateRepository candidateRepository;
    private final CandidateConsentRepository consentRepository;

    public CandidateConsentService(
            CandidateRepository candidateRepository,
            CandidateConsentRepository consentRepository) {
        this.candidateRepository = candidateRepository;
        this.consentRepository = consentRepository;
    }

    @Transactional
    public CandidateConsentResponse accept(UUID studyId, UUID candidateId) {
        Candidate candidate = candidateRepository.findByIdAndStudyId(candidateId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidato não encontrado"));
        if (consentRepository.existsByCandidateId(candidateId)) {
            throw new ConflictException("O consentimento deste candidato já foi registrado");
        }

        CandidateConsent consent = new CandidateConsent();
        consent.setCandidate(candidate);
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
