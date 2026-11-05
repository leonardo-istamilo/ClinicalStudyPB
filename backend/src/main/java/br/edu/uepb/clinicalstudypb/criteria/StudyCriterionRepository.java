package br.edu.uepb.clinicalstudypb.criteria;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudyCriterionRepository extends JpaRepository<StudyCriterion, UUID> {

    List<StudyCriterion> findByStudyIdOrderByTypeAscDisplayOrderAsc(UUID studyId);

    List<StudyCriterion> findByStudyIdAndTypeOrderByDisplayOrderAsc(UUID studyId, CriterionType type);

    Optional<StudyCriterion> findByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByStudyIdAndTypeAndDisplayOrder(UUID studyId, CriterionType type, Integer displayOrder);

    boolean existsByStudyIdAndTypeAndDisplayOrderAndIdNot(UUID studyId, CriterionType type,
                                                          Integer displayOrder, UUID id);

    @Query("select coalesce(max(c.displayOrder), 0) from StudyCriterion c "
            + "where c.study.id = :studyId and c.type = :type")
    int findMaxOrder(@Param("studyId") UUID studyId, @Param("type") CriterionType type);
}
