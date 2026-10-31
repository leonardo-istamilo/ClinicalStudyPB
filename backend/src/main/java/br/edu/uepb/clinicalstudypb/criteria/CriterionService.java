package br.edu.uepb.clinicalstudypb.criteria;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class CriterionService {

    private static final Comparator<StudyCriterion> DISPLAY_ORDER = Comparator
            .comparing(StudyCriterion::getType)
            .thenComparing(StudyCriterion::getDisplayOrder);

    private final StudyRepository studyRepository;
    private final StudyCriterionRepository criterionRepository;

    public CriterionService(StudyRepository studyRepository, StudyCriterionRepository criterionRepository) {
        this.studyRepository = studyRepository;
        this.criterionRepository = criterionRepository;
    }

    @Transactional
    public CriterionResponse create(UUID studyId, CriterionRequest req) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));
        int order = req.order() != null
                ? req.order()
                : criterionRepository.findMaxOrder(studyId, req.type()) + 1;
        if (criterionRepository.existsByStudyIdAndTypeAndDisplayOrder(studyId, req.type(), order)) {
            throw duplicatedOrder(req.type(), order);
        }
        StudyCriterion criterion = new StudyCriterion();
        criterion.setStudy(study);
        criterion.setType(req.type());
        criterion.setDescription(req.description().trim());
        criterion.setDisplayOrder(order);
        return CriterionResponse.from(criterionRepository.save(criterion));
    }

    /** Lista os critérios do estudo: inclusão antes de exclusão e, dentro do tipo, pela ordem. */
    @Transactional(readOnly = true)
    public List<CriterionResponse> list(UUID studyId, CriterionType type) {
        if (!studyRepository.existsById(studyId)) {
            throw new ResourceNotFoundException("Estudo não encontrado");
        }
        List<StudyCriterion> criteria = type == null
                ? criterionRepository.findByStudyId(studyId)
                : criterionRepository.findByStudyIdAndType(studyId, type);
        return criteria.stream().sorted(DISPLAY_ORDER).map(CriterionResponse::from).toList();
    }

    @Transactional
    public CriterionResponse update(UUID studyId, UUID criterionId, CriterionRequest req) {
        StudyCriterion criterion = criterionRepository.findByIdAndStudyId(criterionId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Critério não encontrado"));
        int order = req.order() != null ? req.order() : criterion.getDisplayOrder();
        if (criterionRepository.existsByStudyIdAndTypeAndDisplayOrderAndIdNot(
                studyId, req.type(), order, criterionId)) {
            throw duplicatedOrder(req.type(), order);
        }
        criterion.setType(req.type());
        criterion.setDescription(req.description().trim());
        criterion.setDisplayOrder(order);
        return CriterionResponse.from(criterionRepository.save(criterion));
    }

    private ConflictException duplicatedOrder(CriterionType type, int order) {
        return new ConflictException("Já existe um critério de " + type + " com a ordem " + order + " neste estudo");
    }
}
