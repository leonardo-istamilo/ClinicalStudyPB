package br.edu.uepb.clinicalstudypb.study;

import java.util.EnumSet;
import java.util.Set;

/**
 * Estados do estudo (RF07). O ciclo é sequencial e sem retorno:
 * PLANEJAMENTO → RECRUTAMENTO → EXECUCAO → ENCERRADO (estado final).
 */
public enum StudyStatus {
    PLANEJAMENTO,
    RECRUTAMENTO,
    EXECUCAO,
    ENCERRADO;

    /** Estados para os quais este estado pode avançar. */
    public Set<StudyStatus> allowedNext() {
        return switch (this) {
            case PLANEJAMENTO -> EnumSet.of(RECRUTAMENTO);
            case RECRUTAMENTO -> EnumSet.of(EXECUCAO);
            case EXECUCAO -> EnumSet.of(ENCERRADO);
            case ENCERRADO -> EnumSet.noneOf(StudyStatus.class);
        };
    }

    public boolean canTransitionTo(StudyStatus target) {
        return allowedNext().contains(target);
    }
}
