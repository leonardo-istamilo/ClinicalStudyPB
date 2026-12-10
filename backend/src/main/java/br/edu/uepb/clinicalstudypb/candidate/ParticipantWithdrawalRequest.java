package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "participant_withdrawal_requests")
public class ParticipantWithdrawalRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "included_participant_id", nullable = false)
    private IncludedParticipant participant;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requested_by_id", nullable = false)
    private User requestedBy;

    @Column(length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private WithdrawalRequestStatus status = WithdrawalRequestStatus.PENDENTE;

    @Column(name = "requested_at", nullable = false, updatable = false)
    private Instant requestedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "processed_by_id")
    private User processedBy;

    @Column(name = "processed_at")
    private Instant processedAt;

    void recordDecision(WithdrawalRequestStatus decision, User actor, Instant decidedAt) {
        status = decision;
        processedBy = actor;
        processedAt = decidedAt;
    }

    @PrePersist
    void onCreate() { if (requestedAt == null) requestedAt = Instant.now(); }
}
