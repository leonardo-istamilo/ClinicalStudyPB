package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class PlannedVisitService {

    private final StudyRepository studyRepository;
    private final PlannedVisitRepository plannedVisitRepository;
    private final VisitActivityRepository visitActivityRepository;

    public PlannedVisitService(
            StudyRepository studyRepository,
            PlannedVisitRepository plannedVisitRepository,
            VisitActivityRepository visitActivityRepository) {
        this.studyRepository = studyRepository;
        this.plannedVisitRepository = plannedVisitRepository;
        this.visitActivityRepository = visitActivityRepository;
    }

    @Transactional
    public PlannedVisitResponse create(UUID studyId, PlannedVisitRequest request) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));
        int order = request.order() == null ? plannedVisitRepository.findMaxOrder(studyId) + 1 : request.order();
        requireAvailableOrder(studyId, order, null);

        PlannedVisit visit = new PlannedVisit();
        visit.setStudy(study);
        apply(visit, request, order);
        return toResponse(plannedVisitRepository.save(visit));
    }

    @Transactional(readOnly = true)
    public List<PlannedVisitResponse> list(UUID studyId) {
        if (!studyRepository.existsById(studyId)) {
            throw new ResourceNotFoundException("Estudo não encontrado");
        }
        return plannedVisitRepository.findByStudyIdOrderByVisitOrderAsc(studyId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public PlannedVisitResponse update(UUID studyId, UUID visitId, PlannedVisitRequest request) {
        PlannedVisit visit = plannedVisitRepository.findByIdAndStudyId(visitId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Visita prevista não encontrada"));
        int order = request.order() == null ? visit.getVisitOrder() : request.order();
        requireAvailableOrder(studyId, order, visitId);
        apply(visit, request, order);
        return toResponse(plannedVisitRepository.save(visit));
    }

    private void apply(PlannedVisit visit, PlannedVisitRequest request, int order) {
        visit.setName(request.name().trim());
        visit.setVisitOrder(order);
        visit.setRelativeDay(request.day());
        visit.setDescription(request.description() == null ? null : request.description().trim());
        visit.setWindowBeforeDays(request.windowBeforeDays() == null ? 0 : request.windowBeforeDays());
        visit.setWindowAfterDays(request.windowAfterDays() == null ? 0 : request.windowAfterDays());
    }

    private void requireAvailableOrder(UUID studyId, int order, UUID excludedVisitId) {
        boolean duplicated = excludedVisitId == null
                ? plannedVisitRepository.existsByStudyIdAndVisitOrder(studyId, order)
                : plannedVisitRepository.existsByStudyIdAndVisitOrderAndIdNot(studyId, order, excludedVisitId);
        if (duplicated) {
            throw new ConflictException("Já existe uma visita prevista com a ordem " + order + " neste estudo");
        }
    }

    private PlannedVisitResponse toResponse(PlannedVisit visit) {
        List<VisitActivityResponse> activities = visitActivityRepository
                .findByPlannedVisitIdOrderByActivityOrderAscIdAsc(visit.getId()).stream()
                .map(VisitActivityResponse::from)
                .toList();
        return PlannedVisitResponse.from(visit, activities);
    }
}
