package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor
@Entity
@Table(name = "visit_status_history")
public class VisitStatusHistory {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scheduled_visit_id", nullable = false)
    private ScheduledVisit scheduledVisit;
    @Enumerated(EnumType.STRING) @Column(name = "previous_status", length = 20)
    private ScheduledVisitStatus previousStatus;
    @Enumerated(EnumType.STRING) @Column(name = "new_status", nullable = false, length = 20)
    private ScheduledVisitStatus newStatus;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "changed_by_id", nullable = false)
    private User changedBy;
    @Column(name = "changed_at", nullable = false, updatable = false)
    private Instant changedAt;
    @PrePersist void onCreate() { if (changedAt == null) changedAt = Instant.now(); }
}
