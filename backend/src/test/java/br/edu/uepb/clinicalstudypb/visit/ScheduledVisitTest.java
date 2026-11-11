package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.study.Study;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class ScheduledVisitTest {

    @Test
    void newScheduleStartsAsAgendadaAndCreatedAtIsGenerated() {
        ScheduledVisit schedule = new ScheduledVisit();
        schedule.setStudy(new Study());
        schedule.setIncludedParticipant(new IncludedParticipant());
        schedule.setPlannedVisit(new PlannedVisit());
        schedule.setScheduledAt(Instant.parse("2026-11-12T15:00:00Z"));

        schedule.onCreate();

        assertThat(schedule.getStatus()).isEqualTo(ScheduledVisitStatus.AGENDADA);
        assertThat(schedule.getCreatedAt()).isNotNull();
        assertThat(schedule.getScheduledAt()).isEqualTo(Instant.parse("2026-11-12T15:00:00Z"));
        assertThat(schedule.getStudy()).isNotNull();
        assertThat(schedule.getIncludedParticipant()).isNotNull();
        assertThat(schedule.getPlannedVisit()).isNotNull();
    }

    @Test
    void onCreatePreservesExistingValues() {
        ScheduledVisit schedule = new ScheduledVisit();
        Instant original = Instant.parse("2026-11-10T10:00:00Z");
        schedule.setCreatedAt(original);
        schedule.setStatus(ScheduledVisitStatus.REALIZADA);

        schedule.onCreate();

        assertThat(schedule.getStatus()).isEqualTo(ScheduledVisitStatus.REALIZADA);
        assertThat(schedule.getCreatedAt()).isEqualTo(original);
    }

    @Test
    void onCreateRestoresDefaultStatusWhenNull() {
        ScheduledVisit schedule = new ScheduledVisit();
        schedule.setStatus(null);

        schedule.onCreate();

        assertThat(schedule.getStatus()).isEqualTo(ScheduledVisitStatus.AGENDADA);
    }
}
