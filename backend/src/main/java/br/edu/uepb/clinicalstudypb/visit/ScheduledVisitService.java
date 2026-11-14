package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Service
public class ScheduledVisitService {
    private final StudyRepository studyRepository;
    private final IncludedParticipantRepository participantRepository;
    private final PlannedVisitRepository plannedVisitRepository;
    private final ScheduledVisitRepository scheduledVisitRepository;

    public ScheduledVisitService(StudyRepository studyRepository,
            IncludedParticipantRepository participantRepository, PlannedVisitRepository plannedVisitRepository,
            ScheduledVisitRepository scheduledVisitRepository) {
        this.studyRepository = studyRepository;
        this.participantRepository = participantRepository;
        this.plannedVisitRepository = plannedVisitRepository;
        this.scheduledVisitRepository = scheduledVisitRepository;
    }

    @Transactional
    public ScheduledVisitResponse create(UUID studyId, ScheduledVisitRequest request) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));
        IncludedParticipant participant = participantRepository.findByIdAndStudyId(request.includedParticipantId(), studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Participante não incluído neste estudo"));
        PlannedVisit plannedVisit = plannedVisitRepository.findByIdAndStudyId(request.plannedVisitId(), studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Visita prevista não encontrada neste estudo"));
        validateDate(study, plannedVisit, request.scheduledAt());
        if (scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitId(participant.getId(), plannedVisit.getId())) {
            throw new ConflictException("Já existe agendamento para este participante e visita prevista");
        }
        ScheduledVisit visit = new ScheduledVisit();
        visit.setStudy(study);
        visit.setIncludedParticipant(participant);
        visit.setPlannedVisit(plannedVisit);
        visit.setScheduledAt(request.scheduledAt());
        visit.setStatus(ScheduledVisitStatus.AGENDADA);
        return ScheduledVisitResponse.from(scheduledVisitRepository.save(visit));
    }

    @Transactional(readOnly = true)
    public List<ScheduledVisitResponse> list(UUID studyId) {
        if (!studyRepository.existsById(studyId)) throw new ResourceNotFoundException("Estudo não encontrado");
        return scheduledVisitRepository.findByStudyIdOrderByScheduledAtAscIdAsc(studyId).stream()
                .map(ScheduledVisitResponse::from).toList();
    }

    @Transactional
    public ScheduledVisitResponse update(UUID studyId, UUID scheduledVisitId, ScheduledVisitRequest request) {
        ScheduledVisit visit = scheduledVisitRepository.findByIdAndStudyId(scheduledVisitId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado"));
        if (visit.getStatus() != ScheduledVisitStatus.AGENDADA) {
            throw new BusinessException("Somente visitas AGENDADA podem ser alteradas");
        }
        IncludedParticipant participant = participantRepository.findByIdAndStudyId(request.includedParticipantId(), studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Participante não incluído neste estudo"));
        PlannedVisit plannedVisit = plannedVisitRepository.findByIdAndStudyId(request.plannedVisitId(), studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Visita prevista não encontrada neste estudo"));
        validateDate(visit.getStudy(), plannedVisit, request.scheduledAt());
        boolean duplicate = scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitIdAndIdNot(
                participant.getId(), plannedVisit.getId(), scheduledVisitId);
        if (duplicate) throw new ConflictException("Já existe agendamento para este participante e visita prevista");
        visit.setIncludedParticipant(participant);
        visit.setPlannedVisit(plannedVisit);
        visit.setScheduledAt(request.scheduledAt());
        return ScheduledVisitResponse.from(scheduledVisitRepository.save(visit));
    }

    private void validateDate(Study study, PlannedVisit visit, java.time.Instant scheduledAt) {
        LocalDate date = scheduledAt.atZone(ZoneOffset.UTC).toLocalDate();
        LocalDate expected = study.getStartDate().plusDays(visit.getRelativeDay());
        LocalDate earliest = expected.minusDays(visit.getWindowBeforeDays());
        LocalDate latest = expected.plusDays(visit.getWindowAfterDays());
        if (date.isBefore(earliest) || date.isAfter(latest)) {
            throw new BusinessException("Data do agendamento fora da janela prevista (" + earliest + " a " + latest + ")");
        }
        if (date.isBefore(study.getStartDate()) || date.isAfter(study.getEndDate())) {
            throw new BusinessException("Data do agendamento fora do período do estudo");
        }
    }
}
