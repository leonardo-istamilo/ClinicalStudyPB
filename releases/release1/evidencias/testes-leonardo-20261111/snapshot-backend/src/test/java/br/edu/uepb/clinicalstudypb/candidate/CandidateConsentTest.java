package br.edu.uepb.clinicalstudypb.candidate;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class CandidateConsentTest {

    @Test
    void decisionDefaultsToAccepted() {
        CandidateConsent consent = new CandidateConsent();

        assertThat(consent.getDecision()).isEqualTo(ConsentDecision.ACEITO);
        assertThat(consent.getRegisteredBy()).isNull();
        assertThat(consent.getNote()).isNull();
    }

    @Test
    void onCreateSetsAcceptedAtOnlyWhenMissing() {
        CandidateConsent consent = new CandidateConsent();

        consent.onCreate();

        assertThat(consent.getAcceptedAt()).isNotNull();

        Instant fixed = Instant.parse("2026-01-01T00:00:00Z");
        consent.setAcceptedAt(fixed);
        consent.onCreate();

        assertThat(consent.getAcceptedAt()).isEqualTo(fixed);
    }
}
