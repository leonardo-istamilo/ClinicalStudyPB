package br.edu.uepb.clinicalstudypb.study;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

/** Matriz de transições do estado do estudo (RF07). */
class StudyStatusTest {

    @ParameterizedTest
    @CsvSource({
            "PLANEJAMENTO, RECRUTAMENTO",
            "RECRUTAMENTO, EXECUCAO",
            "EXECUCAO, ENCERRADO"})
    @DisplayName("avança um passo no ciclo")
    void allowsNextStep(StudyStatus from, StudyStatus to) {
        assertThat(from.canTransitionTo(to)).isTrue();
        assertThat(from.allowedNext()).containsExactly(to);
    }

    @ParameterizedTest
    @CsvSource({
            "PLANEJAMENTO, PLANEJAMENTO",
            "PLANEJAMENTO, EXECUCAO",
            "PLANEJAMENTO, ENCERRADO",
            "RECRUTAMENTO, PLANEJAMENTO",
            "RECRUTAMENTO, RECRUTAMENTO",
            "RECRUTAMENTO, ENCERRADO",
            "EXECUCAO, PLANEJAMENTO",
            "EXECUCAO, RECRUTAMENTO",
            "EXECUCAO, EXECUCAO",
            "ENCERRADO, PLANEJAMENTO",
            "ENCERRADO, RECRUTAMENTO",
            "ENCERRADO, EXECUCAO",
            "ENCERRADO, ENCERRADO"})
    @DisplayName("não permite pular etapa, voltar nem repetir o estado")
    void blocksEverythingElse(StudyStatus from, StudyStatus to) {
        assertThat(from.canTransitionTo(to)).isFalse();
    }

    @Test
    void closedIsFinal() {
        assertThat(StudyStatus.ENCERRADO.allowedNext()).isEmpty();
    }
}
