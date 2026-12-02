package br.edu.uepb.clinicalstudypb.visit;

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
@Table(name = "visit_reschedule_requests")
public class VisitRescheduleRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scheduled_visit_id", nullable = false)
    private ScheduledVisit scheduledVisit;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requested_by_id", nullable = false)
    private User requestedBy;

    @Column(name = "proposed_at", nullable = false)
    private Instant proposedAt;

    @Column(length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RescheduleRequestStatus status = RescheduleRequestStatus.PENDENTE;

    @Column(name = "requested_at", nullable = false, updatable = false)
    private Instant requestedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "processed_by_id")
    private User processedBy;

    @Column(name = "processed_at")
    private Instant processedAt;

    @Column(name = "decision_note", length = 500)
    private String decisionNote;

    @PrePersist
    void onCreate() {
        if (status == null) {
            status = RescheduleRequestStatus.PENDENTE;
        }
        if (requestedAt == null) {
            requestedAt = Instant.now();
        }
    }
}
