package br.edu.uepb.clinicalstudypb.visit;

import java.util.EnumSet;
import java.util.Set;

/**
 * Situação de uma visita agendada para um participante (RF12/RF13).
 * Toda visita nasce em AGENDADA e sai dela uma única vez, para REALIZADA, AUSENTE ou CANCELADA.
 * As três situações finais não têm retorno.
 */
public enum ScheduledVisitStatus {
    AGENDADA,
    REALIZADA,
    AUSENTE,
    CANCELADA;

    /** Situações para as quais esta situação pode avançar. */
    public Set<ScheduledVisitStatus> allowedNext() {
        return switch (this) {
            case AGENDADA -> EnumSet.of(REALIZADA, AUSENTE, CANCELADA);
            case REALIZADA, AUSENTE, CANCELADA -> EnumSet.noneOf(ScheduledVisitStatus.class);
        };
    }

    public boolean canTransitionTo(ScheduledVisitStatus target) {
        return allowedNext().contains(target);
    }
}
