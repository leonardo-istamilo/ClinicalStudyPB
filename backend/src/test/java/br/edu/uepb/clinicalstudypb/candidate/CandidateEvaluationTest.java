package br.edu.uepb.clinicalstudypb.candidate;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class CandidateEvaluationTest {

    @Test
    void onCreateSetsEvaluatedAtOnlyWhenMissing() {
        CandidateEvaluation evaluation = new CandidateEvaluation();

        evaluation.onCreate();

        assertThat(evaluation.getEvaluatedAt()).isNotNull();

        Instant fixed = Instant.parse("2026-01-01T00:00:00Z");
        evaluation.setEvaluatedAt(fixed);
        evaluation.onCreate();

        assertThat(evaluation.getEvaluatedAt()).isEqualTo(fixed);
    }
}
