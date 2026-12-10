package br.edu.uepb.clinicalstudypb.candidate;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ParticipantWithdrawalRequestRepository extends JpaRepository<ParticipantWithdrawalRequest, UUID> {
    Optional<ParticipantWithdrawalRequest> findByParticipantIdAndStatus(UUID participantId,
            WithdrawalRequestStatus status);

    Optional<ParticipantWithdrawalRequest> findFirstByParticipantIdOrderByRequestedAtDescIdDesc(UUID participantId);

    List<ParticipantWithdrawalRequest> findByParticipantStudyIdOrderByRequestedAtDescIdDesc(UUID studyId);

    @Query("select r.participant.id from ParticipantWithdrawalRequest r where r.id = :id and r.participant.study.id = :studyId")
    Optional<UUID> findParticipantIdByIdAndStudyId(@Param("id") UUID id, @Param("studyId") UUID studyId);
}
