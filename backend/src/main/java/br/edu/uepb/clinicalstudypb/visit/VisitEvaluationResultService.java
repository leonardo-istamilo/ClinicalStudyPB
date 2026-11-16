package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class VisitEvaluationResultService {
    private final ScheduledVisitRepository scheduledVisitRepository;
    private final VisitActivityRepository activityRepository;
    private final VisitEvaluationResultRepository resultRepository;

    public VisitEvaluationResultService(ScheduledVisitRepository scheduledVisitRepository,
            VisitActivityRepository activityRepository, VisitEvaluationResultRepository resultRepository) {
        this.scheduledVisitRepository = scheduledVisitRepository;
        this.activityRepository = activityRepository;
        this.resultRepository = resultRepository;
    }

    @Transactional
    public VisitEvaluationResultResponse create(UUID studyId, UUID scheduledVisitId,
            VisitEvaluationResultRequest request) {
        ScheduledVisit scheduledVisit = scheduledVisitRepository.findByIdAndStudyId(scheduledVisitId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado"));
        if (scheduledVisit.getStatus() != ScheduledVisitStatus.REALIZADA)
            throw new BusinessException("Resultados só podem ser registrados para visitas REALIZADA");
        VisitActivity activity = activityRepository
                .findByIdAndStudyIdAndPlannedVisitId(request.visitActivityId(), studyId,
                        scheduledVisit.getPlannedVisit().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Atividade não pertence à visita prevista do agendamento"));
        if (resultRepository.existsByScheduledVisitIdAndVisitActivityId(scheduledVisitId, activity.getId()))
            throw new ConflictException("Já existe resultado registrado para esta atividade neste agendamento");
        VisitEvaluationResult result = new VisitEvaluationResult();
        result.setScheduledVisit(scheduledVisit);
        result.setVisitActivity(activity);
        result.setPlannedVisit(scheduledVisit.getPlannedVisit());
        result.setResultValue(request.resultValue().trim());
        result.setNotes(request.notes() == null || request.notes().isBlank() ? null : request.notes().trim());
        return VisitEvaluationResultResponse.from(resultRepository.save(result));
    }

    @Transactional(readOnly = true)
    public List<VisitEvaluationResultResponse> list(UUID studyId, UUID scheduledVisitId) {
        if (!scheduledVisitRepository.existsByIdAndStudyId(scheduledVisitId, studyId))
            throw new ResourceNotFoundException("Agendamento não encontrado");
        return resultRepository.findByScheduledVisitIdOrderByRecordedAtDescIdDesc(scheduledVisitId).stream()
                .map(VisitEvaluationResultResponse::from).toList();
    }
}
