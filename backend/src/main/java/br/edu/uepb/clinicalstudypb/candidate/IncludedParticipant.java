package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.user.User;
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

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "included_participants",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_included_participants_study_candidate",
                        columnNames = {"study_id", "candidate_id"}),
                @UniqueConstraint(
                        name = "uq_included_participants_study_user",
                        columnNames = {"study_id", "user_id"})})
public class IncludedParticipant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "study_id", nullable = false)
    private Study study;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_id", nullable = false)
    private Candidate candidate;

    @Column(name = "included_at", nullable = false, updatable = false)
    private Instant includedAt;

    /** Usuário com perfil PARTICIPANTE vinculado a esta inclusão (RF17); opcional. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    /** Data/hora da retirada (RF16); nulo enquanto o participante estiver ativo no estudo. */
    @Column(name = "withdrawn_at")
    private Instant withdrawnAt;

    @Column(name = "withdrawal_reason", length = 500)
    private String withdrawalReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "withdrawn_by_id")
    private User withdrawnBy;

    public boolean isWithdrawn() {
        return withdrawnAt != null;
    }

    @PrePersist
    void onCreate() {
        if (includedAt == null) {
            includedAt = Instant.now();
        }
    }
}
