package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class CandidateService {

    private final StudyRepository studyRepository;
    private final CandidateRepository candidateRepository;

    public CandidateService(StudyRepository studyRepository, CandidateRepository candidateRepository) {
        this.studyRepository = studyRepository;
        this.candidateRepository = candidateRepository;
    }

    /** Cadastra o candidato com status inicial CADASTRADO. Estudo inexistente → 404; identificador repetido no estudo → 409. */
    @Transactional
    public CandidateResponse create(UUID studyId, CandidateRequest req) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));
        String code = req.code().trim().toUpperCase(Locale.ROOT);
        if (candidateRepository.existsByStudyIdAndCode(studyId, code)) {
            throw new ConflictException("Já existe um candidato com o identificador " + code + " neste estudo");
        }
        Candidate candidate = new Candidate();
        candidate.setStudy(study);
        candidate.setCode(code);
        candidate.setName(req.name().trim());
        candidate.setStatus(CandidateStatus.CADASTRADO);
        return CandidateResponse.from(candidateRepository.save(candidate));
    }

    /** Lista os candidatos do estudo, ordenados pelo identificador. */
    @Transactional(readOnly = true)
    public List<CandidateResponse> list(UUID studyId) {
        if (!studyRepository.existsById(studyId)) {
            throw new ResourceNotFoundException("Estudo não encontrado");
        }
        return candidateRepository.findByStudyIdOrderByCodeAsc(studyId).stream()
                .map(CandidateResponse::from)
                .toList();
    }

    /** Candidato de outro estudo (ou inexistente) devolve 404. */
    @Transactional(readOnly = true)
    public CandidateResponse get(UUID studyId, UUID candidateId) {
        return candidateRepository.findByIdAndStudyId(candidateId, studyId)
                .map(CandidateResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Candidato não encontrado"));
    }
}
