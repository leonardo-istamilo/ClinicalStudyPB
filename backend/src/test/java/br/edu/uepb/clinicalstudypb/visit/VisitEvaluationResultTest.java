package br.edu.uepb.clinicalstudypb.visit;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class VisitEvaluationResultTest {

    @Test
    void onCreateGeneratesRecordedAtAndPreservesFictitiousResult() {
        ScheduledVisit schedule = new ScheduledVisit();
        VisitActivity activity = new VisitActivity();
        PlannedVisit planned = new PlannedVisit();
        VisitEvaluationResult result = new VisitEvaluationResult();
        result.setScheduledVisit(schedule);
        result.setVisitActivity(activity);
        result.setPlannedVisit(planned);
        result.setResultValue("Resultado ficticio: sem observacoes relevantes");
        result.setNotes("Dado usado somente para testes academicos");

        result.onCreate();

        assertThat(result.getRecordedAt()).isNotNull();
        assertThat(result.getScheduledVisit()).isSameAs(schedule);
        assertThat(result.getVisitActivity()).isSameAs(activity);
        assertThat(result.getPlannedVisit()).isSameAs(planned);
        assertThat(result.getResultValue()).contains("ficticio");
        assertThat(result.getNotes()).contains("academicos");
    }

    @Test
    void onCreateDoesNotOverwriteRecordedAt() {
        Instant original = Instant.parse("2026-11-12T12:00:00Z");
        VisitEvaluationResult result = new VisitEvaluationResult();
        result.setRecordedAt(original);

        result.onCreate();

        assertThat(result.getRecordedAt()).isEqualTo(original);
    }
}
