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
}
