package br.edu.uepb.clinicalstudypb.candidate;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class IncludedParticipantTest {

    @Test
    void onCreateSetsIncludedAtOnlyWhenMissing() {
        IncludedParticipant participant = new IncludedParticipant();

        participant.onCreate();

        assertThat(participant.getIncludedAt()).isNotNull();

        Instant fixed = Instant.parse("2026-01-01T00:00:00Z");
        participant.setIncludedAt(fixed);
        participant.onCreate();

        assertThat(participant.getIncludedAt()).isEqualTo(fixed);
    }
}
