package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.study.Study;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

/**
 * Agendamento individual de uma visita do protocolo (RF12).
 * Diferentemente de PlannedVisit (RF06), possui participante e data/hora reais.
 *
 * A migration garante, por chaves estrangeiras compostas, que o participante
 * incluido e a visita prevista pertencam ao mesmo Study.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "scheduled_visits",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_scheduled_visits_participant_planned",
                columnNames = {"included_participant_id", "planned_visit_id"}))
public class ScheduledVisit {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "study_id", nullable = false)
    private Study study;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "included_participant_id", nullable = false)
    private IncludedParticipant includedParticipant;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "planned_visit_id", nullable = false)
    private PlannedVisit plannedVisit;

    /** Horario concreto do agendamento; persistido em UTC no PostgreSQL (TIMESTAMPTZ). */
    @Column(name = "scheduled_at", nullable = false)
    private Instant scheduledAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ScheduledVisitStatus status = ScheduledVisitStatus.AGENDADA;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (status == null) {
            status = ScheduledVisitStatus.AGENDADA;
        }
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}
