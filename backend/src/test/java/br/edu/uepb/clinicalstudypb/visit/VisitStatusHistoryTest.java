package br.edu.uepb.clinicalstudypb.visit;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class VisitStatusHistoryTest {

    @Test
    void changedAtIsGeneratedOnCreate() {
        VisitStatusHistory history = new VisitStatusHistory();

        history.onCreate();

        assertThat(history.getChangedAt()).isNotNull();
    }

    @Test
    void onCreatePreservesExistingChangedAt() {
        VisitStatusHistory history = new VisitStatusHistory();
        Instant original = Instant.parse("2026-11-10T10:00:00Z");
        history.setChangedAt(original);

        history.onCreate();

        assertThat(history.getChangedAt()).isEqualTo(original);
    }
}
