package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class StudyStatusServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock UserRepository userRepository;
    @InjectMocks StudyService studyService;

    private Study studyIn(StudyStatus status) {
        Study s = new Study();
        s.setId(UUID.randomUUID());
        s.setTitle("Estudo");
        s.setObjective("Obj");
        s.setResponsible(TestData.user(Role.PESQUISADOR, true));
        s.setStartDate(LocalDate.of(2026, 11, 1));
        s.setEndDate(LocalDate.of(2027, 1, 1));
        s.setParticipantLimit(10);
        s.setStatus(status);
        s.setCreatedAt(Instant.parse("2026-10-01T10:00:00Z"));
        when(studyRepository.findById(s.getId())).thenReturn(Optional.of(s));
        when(studyRepository.save(any(Study.class))).thenAnswer(i -> i.getArgument(0));
        return s;
    }

    @ParameterizedTest
    @CsvSource({
            "PLANEJAMENTO, RECRUTAMENTO",
            "RECRUTAMENTO, EXECUCAO",
            "EXECUCAO, ENCERRADO"})
    @DisplayName("transição válida grava o novo estado")
    void validTransition(StudyStatus from, StudyStatus to) {
        Study s = studyIn(from);

        StudyResponse res = studyService.changeStatus(s.getId(), to);

        assertThat(res.status()).isEqualTo(to);
        assertThat(s.getStatus()).isEqualTo(to);
        verify(studyRepository).save(s);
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
    @DisplayName("transição inválida devolve 409 com o estado permitido e não grava")
    void invalidTransition(StudyStatus from, StudyStatus to) {
        Study s = studyIn(from);

        var exception = assertThatThrownBy(() -> studyService.changeStatus(s.getId(), to))
                .isInstanceOf(ConflictException.class);
        if (from.allowedNext().isEmpty()) {
            exception.hasMessageContaining(from.name())
                    .hasMessageContaining("não pode mudar de estado");
        } else {
            exception.hasMessageContaining(from + " → " + to)
                    .hasMessageContaining(from.allowedNext().iterator().next().name());
        }
        assertThat(s.getStatus()).isEqualTo(from);
        verify(studyRepository, never()).save(any());
    }

    @Test
    void studyNotFound() {
        UUID id = UUID.randomUUID();
        when(studyRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studyService.changeStatus(id, StudyStatus.RECRUTAMENTO))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
