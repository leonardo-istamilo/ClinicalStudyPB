package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Consultas de persistencia para os services REST do RF12/RF13. */
public interface ScheduledVisitRepository extends JpaRepository<ScheduledVisit, UUID> {

    Optional<ScheduledVisit> findByIdAndStudyId(UUID id, UUID studyId);

    List<ScheduledVisit> findByStudyIdOrderByScheduledAtAscIdAsc(UUID studyId);

    List<ScheduledVisit> findByIncludedParticipantIdOrderByScheduledAtAscIdAsc(UUID includedParticipantId);

    boolean existsByIncludedParticipantIdAndPlannedVisitId(UUID includedParticipantId, UUID plannedVisitId);

    boolean existsByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByIncludedParticipantIdAndPlannedVisitIdAndIdNot(
            UUID includedParticipantId, UUID plannedVisitId, UUID id);

    List<ScheduledVisit> findByIncludedParticipantIdAndStudyIdOrderByScheduledAtAscIdAsc(
            UUID includedParticipantId, UUID studyId);
}
