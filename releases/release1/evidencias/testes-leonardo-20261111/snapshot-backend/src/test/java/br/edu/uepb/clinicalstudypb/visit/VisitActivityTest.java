package br.edu.uepb.clinicalstudypb.visit;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class VisitActivityTest {

    @Test
    void onCreateSetsCreatedAtOnlyWhenMissing() {
        VisitActivity activity = new VisitActivity();

        activity.onCreate();

        assertThat(activity.getCreatedAt()).isNotNull();

        Instant fixed = Instant.parse("2026-01-01T00:00:00Z");
        activity.setCreatedAt(fixed);
        activity.onCreate();

        assertThat(activity.getCreatedAt()).isEqualTo(fixed);
    }
}
