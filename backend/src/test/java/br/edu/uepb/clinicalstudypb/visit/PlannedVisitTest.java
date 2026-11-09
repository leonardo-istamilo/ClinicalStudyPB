package br.edu.uepb.clinicalstudypb.visit;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class PlannedVisitTest {

    @Test
    void windowsDefaultToZero() {
        PlannedVisit visit = new PlannedVisit();

        assertThat(visit.getWindowBeforeDays()).isZero();
        assertThat(visit.getWindowAfterDays()).isZero();
    }

    @Test
    void onCreateSetsCreatedAtOnlyWhenMissing() {
        PlannedVisit visit = new PlannedVisit();

        visit.onCreate();

        assertThat(visit.getCreatedAt()).isNotNull();

        Instant fixed = Instant.parse("2026-01-01T00:00:00Z");
        visit.setCreatedAt(fixed);
        visit.onCreate();

        assertThat(visit.getCreatedAt()).isEqualTo(fixed);
    }
}
