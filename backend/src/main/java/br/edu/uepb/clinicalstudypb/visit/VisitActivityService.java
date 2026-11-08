package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class VisitActivityService {

    private final PlannedVisitRepository plannedVisitRepository;
    private final VisitActivityRepository visitActivityRepository;

    public VisitActivityService(
            PlannedVisitRepository plannedVisitRepository,
            VisitActivityRepository visitActivityRepository) {
        this.plannedVisitRepository = plannedVisitRepository;
        this.visitActivityRepository = visitActivityRepository;
    }

    @Transactional
    public VisitActivityResponse create(UUID studyId, UUID visitId, VisitActivityRequest request) {
        PlannedVisit visit = requireVisit(studyId, visitId);
        int order = request.order() == null
                ? visitActivityRepository.findMaxOrderByVisitId(visitId) + 1
                : request.order();
        requireAvailableOrder(visitId, order, null);

        VisitActivity activity = new VisitActivity();
        activity.setStudy(visit.getStudy());
        activity.setPlannedVisit(visit);
        apply(activity, request, order);
        return VisitActivityResponse.from(visitActivityRepository.save(activity));
    }

    @Transactional(readOnly = true)
    public List<VisitActivityResponse> list(UUID studyId, UUID visitId) {
        requireVisit(studyId, visitId);
        return visitActivityRepository.findByPlannedVisitIdOrderByActivityOrderAscIdAsc(visitId).stream()
                .map(VisitActivityResponse::from)
                .toList();
    }

    @Transactional
    public VisitActivityResponse update(
            UUID studyId, UUID visitId, UUID activityId, VisitActivityRequest request) {
        requireVisit(studyId, visitId);
        VisitActivity activity = visitActivityRepository
                .findByIdAndStudyIdAndPlannedVisitId(activityId, studyId, visitId)
                .orElseThrow(() -> new ResourceNotFoundException("Atividade prevista não encontrada"));
        int order = request.order() == null ? activity.getActivityOrder() : request.order();
        requireAvailableOrder(visitId, order, activityId);
        apply(activity, request, order);
        return VisitActivityResponse.from(visitActivityRepository.save(activity));
    }

    private PlannedVisit requireVisit(UUID studyId, UUID visitId) {
        return plannedVisitRepository.findByIdAndStudyId(visitId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Visita prevista não encontrada"));
    }

    private void apply(VisitActivity activity, VisitActivityRequest request, int order) {
        activity.setName(request.name().trim());
        activity.setDescription(request.description() == null ? null : request.description().trim());
        activity.setActivityOrder(order);
    }

    private void requireAvailableOrder(UUID visitId, int order, UUID excludedActivityId) {
        boolean duplicated = excludedActivityId == null
                ? visitActivityRepository.existsByPlannedVisitIdAndActivityOrder(visitId, order)
                : visitActivityRepository.existsByPlannedVisitIdAndActivityOrderAndIdNot(
                        visitId, order, excludedActivityId);
        if (duplicated) {
            throw new ConflictException("Já existe uma atividade prevista com a ordem " + order + " nesta visita");
        }
    }
}
