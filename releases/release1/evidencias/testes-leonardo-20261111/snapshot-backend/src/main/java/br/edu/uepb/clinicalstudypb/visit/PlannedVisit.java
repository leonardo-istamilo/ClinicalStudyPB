package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.study.Study;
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
 * Visita prevista no protocolo do estudo (cronograma). Não é agendamento de participante (RF12):
 * {@code relativeDay} é o dia-alvo a partir do início do acompanhamento (dia 0 = visita inicial), nunca uma data.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "planned_visits",
        uniqueConstraints = @UniqueConstraint(name = "uq_planned_visits_study_order", columnNames = {"study_id", "visit_order"}))
public class PlannedVisit {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "study_id", nullable = false)
    private Study study;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    /** Posição da visita na sequência do protocolo (1, 2, 3...), única por estudo. */
    @Column(name = "visit_order", nullable = false)
    private Integer visitOrder;

    /** Dia-alvo da visita, em dias após o início do acompanhamento (0 = visita inicial). */
    @Column(name = "relative_day", nullable = false)
    private Integer relativeDay;

    /** Tolerância, em dias, antes do dia-alvo. */
    @Column(name = "window_before_days", nullable = false)
    private Integer windowBeforeDays = 0;

    /** Tolerância, em dias, depois do dia-alvo. */
    @Column(name = "window_after_days", nullable = false)
    private Integer windowAfterDays = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}
