package br.edu.uepb.clinicalstudypb.criteria;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CriterionServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock StudyCriterionRepository criterionRepository;
    @InjectMocks CriterionService criterionService;

    private Study study() {
        Study s = new Study();
        s.setId(UUID.randomUUID());
        s.setTitle("Estudo");
        when(studyRepository.findById(s.getId())).thenReturn(Optional.of(s));
        when(studyRepository.existsById(s.getId())).thenReturn(true);
        return s;
    }

    private StudyCriterion criterion(Study study, CriterionType type, int order, String description) {
        StudyCriterion c = new StudyCriterion();
        c.setId(UUID.randomUUID());
        c.setStudy(study);
        c.setType(type);
        c.setDescription(description);
        c.setDisplayOrder(order);
        c.setCreatedAt(Instant.parse("2026-10-01T10:00:00Z"));
        return c;
    }

    @Test
    @DisplayName("cria critério com ordem informada e descrição aparada")
    void createWithExplicitOrder() {
        Study s = study();
        when(criterionRepository.save(any(StudyCriterion.class))).thenAnswer(i -> i.getArgument(0));

        CriterionResponse res = criterionService.create(s.getId(),
                new CriterionRequest(CriterionType.INCLUSAO, "  Idade maior que 18 anos  ", 2));

        ArgumentCaptor<StudyCriterion> saved = ArgumentCaptor.forClass(StudyCriterion.class);
        verify(criterionRepository).save(saved.capture());
        assertThat(saved.getValue().getStudy()).isSameAs(s);
        assertThat(saved.getValue().getType()).isEqualTo(CriterionType.INCLUSAO);
        assertThat(saved.getValue().getDescription()).isEqualTo("Idade maior que 18 anos");
        assertThat(saved.getValue().getDisplayOrder()).isEqualTo(2);
        assertThat(res.studyId()).isEqualTo(s.getId());
        assertThat(res.order()).isEqualTo(2);
    }

    @Test
    @DisplayName("sem ordem informada, vai para o fim da lista do tipo")
    void createWithoutOrderAppendsToEnd() {
        Study s = study();
        when(criterionRepository.findMaxOrder(s.getId(), CriterionType.EXCLUSAO)).thenReturn(4);
        when(criterionRepository.save(any(StudyCriterion.class))).thenAnswer(i -> i.getArgument(0));

        CriterionResponse res = criterionService.create(s.getId(),
                new CriterionRequest(CriterionType.EXCLUSAO, "Gestante", null));

        assertThat(res.order()).isEqualTo(5);
    }

    @Test
    @DisplayName("rejeita ordem repetida no mesmo tipo (409)")
    void createDuplicatedOrder() {
        Study s = study();
        when(criterionRepository.existsByStudyIdAndTypeAndDisplayOrder(s.getId(), CriterionType.INCLUSAO, 1))
                .thenReturn(true);

        assertThatThrownBy(() -> criterionService.create(s.getId(),
                new CriterionRequest(CriterionType.INCLUSAO, "Texto", 1)))
                .isInstanceOf(ConflictException.class);
        verify(criterionRepository, never()).save(any());
    }

    @Test
    void createStudyNotFound() {
        UUID id = UUID.randomUUID();
        when(studyRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> criterionService.create(id,
                new CriterionRequest(CriterionType.INCLUSAO, "Texto", 1)))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(criterionRepository, never()).save(any());
    }

    @Test
    @DisplayName("lista com inclusão antes de exclusão e, no tipo, pela ordem")
    void listIsSorted() {
        Study s = study();
        when(criterionRepository.findByStudyIdOrderByTypeAscDisplayOrderAsc(s.getId())).thenReturn(List.of(
                criterion(s, CriterionType.INCLUSAO, 1, "Maior de 18 anos"),
                criterion(s, CriterionType.INCLUSAO, 2, "Diagnóstico confirmado"),
                criterion(s, CriterionType.EXCLUSAO, 1, "Gestante")));

        List<CriterionResponse> res = criterionService.list(s.getId(), null);

        verify(criterionRepository).findByStudyIdOrderByTypeAscDisplayOrderAsc(s.getId());
        assertThat(res).extracting(CriterionResponse::type, CriterionResponse::order)
                .containsExactly(
                        tuple(CriterionType.INCLUSAO, 1),
                        tuple(CriterionType.INCLUSAO, 2),
                        tuple(CriterionType.EXCLUSAO, 1));
    }

    @Test
    void listFilteredByType() {
        Study s = study();
        when(criterionRepository.findByStudyIdAndTypeOrderByDisplayOrderAsc(s.getId(), CriterionType.EXCLUSAO))
                .thenReturn(List.of(criterion(s, CriterionType.EXCLUSAO, 1, "Gestante")));

        List<CriterionResponse> res = criterionService.list(s.getId(), CriterionType.EXCLUSAO);

        assertThat(res).hasSize(1);
        verify(criterionRepository)
                .findByStudyIdAndTypeOrderByDisplayOrderAsc(s.getId(), CriterionType.EXCLUSAO);
        verify(criterionRepository, never()).findByStudyIdOrderByTypeAscDisplayOrderAsc(any());
    }

    @Test
    void listStudyNotFound() {
        UUID id = UUID.randomUUID();
        when(studyRepository.existsById(id)).thenReturn(false);

        assertThatThrownBy(() -> criterionService.list(id, null))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("altera tipo e texto e mantém a ordem quando ela não é informada")
    void updateKeepsOrderWhenNull() {
        Study s = study();
        StudyCriterion c = criterion(s, CriterionType.INCLUSAO, 3, "Texto antigo");
        when(criterionRepository.findByIdAndStudyId(c.getId(), s.getId())).thenReturn(Optional.of(c));
        when(criterionRepository.save(any(StudyCriterion.class))).thenAnswer(i -> i.getArgument(0));

        CriterionResponse res = criterionService.update(s.getId(), c.getId(),
                new CriterionRequest(CriterionType.EXCLUSAO, "  Texto novo ", null));

        assertThat(res.type()).isEqualTo(CriterionType.EXCLUSAO);
        assertThat(res.description()).isEqualTo("Texto novo");
        assertThat(res.order()).isEqualTo(3);
    }

    @Test
    void updateChangesOrder() {
        Study s = study();
        StudyCriterion c = criterion(s, CriterionType.INCLUSAO, 1, "Texto");
        when(criterionRepository.findByIdAndStudyId(c.getId(), s.getId())).thenReturn(Optional.of(c));
        when(criterionRepository.save(any(StudyCriterion.class))).thenAnswer(i -> i.getArgument(0));

        CriterionResponse res = criterionService.update(s.getId(), c.getId(),
                new CriterionRequest(CriterionType.INCLUSAO, "Texto", 5));

        assertThat(res.order()).isEqualTo(5);
    }

    @Test
    @DisplayName("alteração para ordem já usada por outro critério devolve 409")
    void updateDuplicatedOrder() {
        Study s = study();
        StudyCriterion c = criterion(s, CriterionType.INCLUSAO, 1, "Texto");
        when(criterionRepository.findByIdAndStudyId(c.getId(), s.getId())).thenReturn(Optional.of(c));
        when(criterionRepository.existsByStudyIdAndTypeAndDisplayOrderAndIdNot(
                s.getId(), CriterionType.INCLUSAO, 2, c.getId())).thenReturn(true);

        assertThatThrownBy(() -> criterionService.update(s.getId(), c.getId(),
                new CriterionRequest(CriterionType.INCLUSAO, "Texto", 2)))
                .isInstanceOf(ConflictException.class);
        verify(criterionRepository, never()).save(any());
    }

    @Test
    @DisplayName("critério de outro estudo (ou inexistente) devolve 404")
    void updateNotFound() {
        UUID studyId = UUID.randomUUID();
        UUID criterionId = UUID.randomUUID();
        when(criterionRepository.findByIdAndStudyId(criterionId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> criterionService.update(studyId, criterionId,
                new CriterionRequest(CriterionType.INCLUSAO, "Texto", 1)))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("StudyCriterion.onCreate preenche createdAt só se ainda estiver nulo")
    void onCreateSetsTimestamp() {
        StudyCriterion c = new StudyCriterion();
        c.onCreate();
        assertThat(c.getCreatedAt()).isNotNull();

        Instant fixed = Instant.parse("2026-01-01T00:00:00Z");
        c.setCreatedAt(fixed);
        c.onCreate();
        assertThat(c.getCreatedAt()).isEqualTo(fixed);
    }
}
