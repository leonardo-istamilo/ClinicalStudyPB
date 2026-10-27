package br.edu.uepb.clinicalstudypb.study;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface StudyRepository extends JpaRepository<Study, UUID> {

    @Override
    @EntityGraph(attributePaths = "responsible")
    Page<Study> findAll(Pageable pageable);

    @Override
    @EntityGraph(attributePaths = "responsible")
    Optional<Study> findById(UUID id);
}
