package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.user.PageResponse;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.UUID;
import java.util.stream.Collectors;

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
        Authentication actor = SecurityContextHolder.getContext().getAuthentication();
        if (actor != null && actor.getAuthorities().stream().noneMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            User creator = userRepository.findByEmail(actor.getName())
                    .orElseThrow(() -> new AccessDeniedException("Usuário não encontrado"));
            if (!creator.getId().equals(req.responsibleId()))
                throw new AccessDeniedException("Pesquisador só pode criar estudo sob sua responsabilidade");
        }
        Study study = new Study();
        apply(study, req);
        study.setStatus(StudyStatus.PLANEJAMENTO);
        return StudyResponse.from(studyRepository.save(study));
    }

    @Transactional(readOnly = true)
    public PageResponse<StudyResponse> list(Pageable pageable) {
        Authentication actor = SecurityContextHolder.getContext().getAuthentication();
        if (actor != null && actor.getAuthorities().stream().noneMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            User user = userRepository.findByEmail(actor.getName())
                    .orElseThrow(() -> new AccessDeniedException("Usuário não encontrado"));
            return PageResponse.from(studyRepository.findAccessible(user.getId(), pageable).map(StudyResponse::from));
        }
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

    /** Avança o estado do estudo (RF07). Transição fora do ciclo definido em {@link StudyStatus} gera 409. */
    @Transactional
    public StudyResponse changeStatus(UUID id, StudyStatus target) {
        Study study = find(id);
        StudyStatus current = study.getStatus();
        if (!current.canTransitionTo(target)) {
            throw new ConflictException(transitionMessage(current, target));
        }
        study.setStatus(target);
        return StudyResponse.from(studyRepository.save(study));
    }

    private String transitionMessage(StudyStatus current, StudyStatus target) {
        if (current.allowedNext().isEmpty()) {
            return "O estudo está " + current + " e não pode mudar de estado";
        }
        String allowed = current.allowedNext().stream().map(Enum::name).collect(Collectors.joining(", "));
        return "Transição não permitida: " + current + " → " + target + ". Estado permitido a partir de "
                + current + ": " + allowed;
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
