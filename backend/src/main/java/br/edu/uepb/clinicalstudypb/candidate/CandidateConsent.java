package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.user.User;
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
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "candidate_consents",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_candidate_consents_candidate",
                columnNames = "candidate_id"))
public class CandidateConsent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false)
    private Candidate candidate;

    /** Decisão do candidato. Os consentimentos registrados até aqui são todos aceites. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ConsentDecision decision = ConsentDecision.ACEITO;

    /** Data e hora do registro da decisão (definida pelo servidor). */
    @Column(name = "accepted_at", nullable = false, updatable = false)
    private Instant acceptedAt;

    /** Usuário que registrou o consentimento. Opcional por enquanto: o service atual ainda não o informa. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registered_by")
    private User registeredBy;

    /** Observação fictícia, sem dados clínicos reais. */
    @Column(length = 500)
    private String note;

    @PrePersist
    void onCreate() {
        if (acceptedAt == null) {
            acceptedAt = Instant.now();
        }
    }
}
