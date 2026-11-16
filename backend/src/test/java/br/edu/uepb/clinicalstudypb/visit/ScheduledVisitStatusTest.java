package br.edu.uepb.clinicalstudypb.visit;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;

import static org.assertj.core.api.Assertions.assertThat;

/** RF13: ciclo de situações da visita agendada. */
class ScheduledVisitStatusTest {

    @Test
    void agendadaCanAdvanceToRealizadaAusenteOrCancelada() {
        assertThat(ScheduledVisitStatus.AGENDADA.allowedNext())
                .containsExactlyInAnyOrder(ScheduledVisitStatus.REALIZADA, ScheduledVisitStatus.AUSENTE,
                        ScheduledVisitStatus.CANCELADA);
    }

    @ParameterizedTest
    @CsvSource({"REALIZADA", "AUSENTE", "CANCELADA"})
    void allowsEachTransitionFromAgendada(ScheduledVisitStatus target) {
        assertThat(ScheduledVisitStatus.AGENDADA.canTransitionTo(target)).isTrue();
    }

    @Test
    void agendadaCannotTransitionToItself() {
        assertThat(ScheduledVisitStatus.AGENDADA.canTransitionTo(ScheduledVisitStatus.AGENDADA)).isFalse();
    }

    @ParameterizedTest
    @EnumSource(value = ScheduledVisitStatus.class, names = {"REALIZADA", "AUSENTE", "CANCELADA"})
    void finalStatusesHaveNoNextStatus(ScheduledVisitStatus current) {
        assertThat(current.allowedNext()).isEmpty();
        for (ScheduledVisitStatus target : ScheduledVisitStatus.values()) {
            assertThat(current.canTransitionTo(target)).as("%s -> %s", current, target).isFalse();
        }
    }
}
