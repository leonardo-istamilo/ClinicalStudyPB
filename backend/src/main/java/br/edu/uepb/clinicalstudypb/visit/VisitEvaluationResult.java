package br.edu.uepb.clinicalstudypb.visit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
 * RF14: resultado ficticio de uma atividade prevista, registrada para
 * a visita agendada de um participante.
 *
 * Nao confundir com CandidateEvaluation (elegibilidade/RF09).
 * plannedVisit explicita a visita de protocolo comum aos dois vinculos;
 * a migration V15 garante essa consistencia usando FKs compostas.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "visit_evaluation_results",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_visit_evaluation_results_schedule_activity",
                columnNames = {"scheduled_visit_id", "visit_activity_id"}))
public class VisitEvaluationResult {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scheduled_visit_id", nullable = false)
    private ScheduledVisit scheduledVisit;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "visit_activity_id", nullable = false)
    private VisitActivity visitActivity;

    /**
     * Visita prevista compartilhada pelo agendamento e pela atividade.
     * O futuro service deve usar scheduledVisit.getPlannedVisit() e verificar
     * que visitActivity.getPlannedVisit() aponta para a mesma visita.
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "planned_visit_id", nullable = false)
    private PlannedVisit plannedVisit;

    /** Apenas dado ficticio; nao representa interpretacao clinica. */
    @Column(name = "result_value", nullable = false, length = 1000)
    private String resultValue;

    @Column(name = "notes", length = 1000)
    private String notes;

    @Column(name = "recorded_at", nullable = false, updatable = false)
    private Instant recordedAt;

    @PrePersist
    void onCreate() {
        if (recordedAt == null) {
            recordedAt = Instant.now();
        }
    }
}
