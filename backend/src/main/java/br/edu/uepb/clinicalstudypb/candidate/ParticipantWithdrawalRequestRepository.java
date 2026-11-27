package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ParticipantWithdrawalRequestRepository extends JpaRepository<ParticipantWithdrawalRequest, UUID> {
    Optional<ParticipantWithdrawalRequest> findByParticipantId(UUID participantId);
    List<ParticipantWithdrawalRequest> findByParticipantStudyIdOrderByRequestedAtDesc(UUID studyId);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ParticipantWithdrawalRequest r where r.id = :id and r.participant.study.id = :studyId")
    Optional<ParticipantWithdrawalRequest> findByIdAndStudyIdForUpdate(@Param("id") UUID id, @Param("studyId") UUID studyId);
}
