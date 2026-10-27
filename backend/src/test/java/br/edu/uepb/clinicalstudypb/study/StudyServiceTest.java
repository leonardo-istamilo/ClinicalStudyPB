package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.PageResponse;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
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
class StudyServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock UserRepository userRepository;
    @InjectMocks StudyService studyService;

    private StudyRequest request(UUID responsibleId, LocalDate start, LocalDate end) {
        return new StudyRequest("  Estudo X ", "  Objetivo  ", responsibleId, start, end, 30);
    }

    private User pesquisador() {
        User u = TestData.user(Role.PESQUISADOR, true);
        when(userRepository.findById(u.getId())).thenReturn(Optional.of(u));
        return u;
    }

    @Test
    @DisplayName("cria estudo sempre em PLANEJAMENTO, com textos aparados")
    void createOk() {
        User resp = pesquisador();
        when(studyRepository.save(any(Study.class))).thenAnswer(i -> i.getArgument(0));

        StudyResponse res = studyService.create(
                request(resp.getId(), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1)));

        ArgumentCaptor<Study> saved = ArgumentCaptor.forClass(Study.class);
        verify(studyRepository).save(saved.capture());
        assertThat(saved.getValue().getStatus()).isEqualTo(StudyStatus.PLANEJAMENTO);
        assertThat(saved.getValue().getTitle()).isEqualTo("Estudo X");
        assertThat(saved.getValue().getObjective()).isEqualTo("Objetivo");
        assertThat(saved.getValue().getParticipantLimit()).isEqualTo(30);
        assertThat(res.responsible().id()).isEqualTo(resp.getId());
    }

    @Test
    @DisplayName("aceita estudo de um dia (término igual ao início)")
    void createSameDayOk() {
        User resp = pesquisador();
        when(studyRepository.save(any(Study.class))).thenAnswer(i -> i.getArgument(0));
        LocalDate day = LocalDate.of(2026, 11, 1);

        assertThat(studyService.create(request(resp.getId(), day, day)).startDate()).isEqualTo(day);
    }

    @Test
    @DisplayName("rejeita término anterior ao início")
    void createEndBeforeStart() {
        User resp = pesquisador();

        assertThatThrownBy(() -> studyService.create(
                request(resp.getId(), LocalDate.of(2026, 12, 1), LocalDate.of(2026, 11, 1))))
                .isInstanceOf(BusinessException.class);
        verify(studyRepository, never()).save(any());
    }

    @Test
    void createResponsibleNotFound() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studyService.create(
                request(id, LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1))))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("responsável precisa ser PESQUISADOR")
    void createResponsibleWrongRole() {
        User admin = TestData.user(Role.ADMIN, true);
        when(userRepository.findById(admin.getId())).thenReturn(Optional.of(admin));

        assertThatThrownBy(() -> studyService.create(
                request(admin.getId(), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1))))
                .isInstanceOf(BusinessException.class);
    }

    @Test
    @DisplayName("responsável precisa estar ativo")
    void createResponsibleInactive() {
        User inactive = TestData.user(Role.PESQUISADOR, false);
        when(userRepository.findById(inactive.getId())).thenReturn(Optional.of(inactive));

        assertThatThrownBy(() -> studyService.create(
                request(inactive.getId(), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1))))
                .isInstanceOf(BusinessException.class);
    }

    @Test
    void listReturnsPage() {
        User resp = TestData.user(Role.PESQUISADOR, true);
        Study s = study(resp);
        when(studyRepository.findAll(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(s), PageRequest.of(0, 20), 1));

        PageResponse<StudyResponse> page = studyService.list(PageRequest.of(0, 20));

        assertThat(page.content()).hasSize(1);
        assertThat(page.totalElements()).isEqualTo(1);
    }

    @Test
    void getFoundAndNotFound() {
        User resp = TestData.user(Role.PESQUISADOR, true);
        Study s = study(resp);
        when(studyRepository.findById(s.getId())).thenReturn(Optional.of(s));
        UUID missing = UUID.randomUUID();
        when(studyRepository.findById(missing)).thenReturn(Optional.empty());

        assertThat(studyService.get(s.getId()).title()).isEqualTo("Estudo");
        assertThatThrownBy(() -> studyService.get(missing)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("atualiza um estudo existente sem mexer no status")
    void updateOk() {
        User resp = pesquisador();
        Study s = study(resp);
        s.setStatus(StudyStatus.RECRUTAMENTO);
        when(studyRepository.findById(s.getId())).thenReturn(Optional.of(s));
        when(studyRepository.save(any(Study.class))).thenAnswer(i -> i.getArgument(0));

        StudyResponse res = studyService.update(s.getId(),
                request(resp.getId(), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1)));

        assertThat(res.title()).isEqualTo("Estudo X");
        assertThat(res.status()).isEqualTo(StudyStatus.RECRUTAMENTO);
    }

    @Test
    void updateNotFound() {
        UUID id = UUID.randomUUID();
        when(studyRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studyService.update(id,
                request(UUID.randomUUID(), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1))))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("Study.onCreate preenche createdAt só se ainda estiver nulo")
    void onCreateSetsTimestamp() {
        Study s = new Study();
        s.onCreate();
        assertThat(s.getCreatedAt()).isNotNull();
        assertThat(s.getStatus()).isEqualTo(StudyStatus.PLANEJAMENTO);

        java.time.Instant fixed = java.time.Instant.parse("2026-01-01T00:00:00Z");
        s.setCreatedAt(fixed);
        s.onCreate();
        assertThat(s.getCreatedAt()).isEqualTo(fixed);
    }

    private Study study(User responsible) {
        Study s = new Study();
        s.setId(UUID.randomUUID());
        s.setTitle("Estudo");
        s.setObjective("Obj");
        s.setResponsible(responsible);
        s.setStartDate(LocalDate.of(2026, 11, 1));
        s.setEndDate(LocalDate.of(2027, 1, 1));
        s.setParticipantLimit(10);
        s.setStatus(StudyStatus.PLANEJAMENTO);
        s.setCreatedAt(java.time.Instant.parse("2026-10-01T10:00:00Z"));
        return s;
    }
}
