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
@Table(name = "visit_confirmations", uniqueConstraints =
        @UniqueConstraint(name = "uq_visit_confirmations_visit", columnNames = "scheduled_visit_id"))
public class VisitConfirmation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scheduled_visit_id", nullable = false, unique = true)
    private ScheduledVisit scheduledVisit;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "confirmed_by_id", nullable = false)
    private User confirmedBy;

    @Column(length = 500)
    private String note;

    @Column(name = "confirmed_at", nullable = false, updatable = false)
    private Instant confirmedAt;

    @PrePersist
    void onCreate() {
        if (confirmedAt == null) {
            confirmedAt = Instant.now();
        }
    }
}
