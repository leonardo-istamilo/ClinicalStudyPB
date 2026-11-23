package br.edu.uepb.clinicalstudypb.study;

import jakarta.persistence.*;
import lombok.*;
import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;

/** Projeção JPA do vínculo para consultas paginadas respeitarem a ordenação do estudo. */
@Entity
@Table(name = "study_team")
@IdClass(StudyTeam.Key.class)
@Getter @Setter @NoArgsConstructor
public class StudyTeam {
    @Id @Column(name = "study_id") private UUID studyId;
    @Id @Column(name = "user_id") private UUID userId;
    @Column(name = "granted_by_id", nullable = false) private UUID grantedById;
    @Column(name = "granted_at", nullable = false) private Instant grantedAt;

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class Key implements Serializable {
        private UUID studyId;
        private UUID userId;
    }
}
