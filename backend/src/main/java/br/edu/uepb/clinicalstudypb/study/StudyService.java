package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.user.PageResponse;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class StudyService {

    private final StudyRepository studyRepository;
    private final UserRepository userRepository;

    public StudyService(StudyRepository studyRepository, UserRepository userRepository) {
        this.studyRepository = studyRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public StudyResponse create(StudyRequest req) {
        Study study = new Study();
        apply(study, req);
        study.setStatus(StudyStatus.PLANEJAMENTO);
        return StudyResponse.from(studyRepository.save(study));
    }

    @Transactional(readOnly = true)
    public PageResponse<StudyResponse> list(Pageable pageable) {
        return PageResponse.from(studyRepository.findAll(pageable).map(StudyResponse::from));
    }

    @Transactional(readOnly = true)
    public StudyResponse get(UUID id) {
        return StudyResponse.from(find(id));
    }

    @Transactional
    public StudyResponse update(UUID id, StudyRequest req) {
        Study study = find(id);
        apply(study, req);
        return StudyResponse.from(studyRepository.save(study));
    }

    private void apply(Study study, StudyRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new BusinessException("Data de término não pode ser anterior à data de início");
        }
        User responsible = userRepository.findById(req.responsibleId())
                .orElseThrow(() -> new ResourceNotFoundException("Responsável não encontrado"));
        if (responsible.getRole() != Role.PESQUISADOR || !responsible.isActive()) {
            throw new BusinessException("O responsável deve ser um usuário PESQUISADOR ativo");
        }
        study.setTitle(req.title().trim());
        study.setObjective(req.objective().trim());
        study.setResponsible(responsible);
        study.setStartDate(req.startDate());
        study.setEndDate(req.endDate());
        study.setParticipantLimit(req.participantLimit());
    }

    private Study find(UUID id) {
        return studyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));
    }
}
