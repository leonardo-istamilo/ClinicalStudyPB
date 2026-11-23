package br.edu.uepb.clinicalstudypb.study;

import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface StudyRepository extends JpaRepository<Study, UUID> {

    @Override
    @EntityGraph(attributePaths = "responsible")
    Page<Study> findAll(Pageable pageable);

    @Override
    @EntityGraph(attributePaths = "responsible")
    Optional<Study> findById(UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Study s where s.id = :studyId")
    Optional<Study> findByIdForUpdate(@Param("studyId") UUID studyId);

    @EntityGraph(attributePaths = "responsible")
    @Query("select s from Study s where s.responsible.id = :userId or exists "
            + "(select t from StudyTeam t where t.studyId = s.id and t.userId = :userId)")
    Page<Study> findAccessible(@Param("userId") UUID userId, Pageable pageable);
}
