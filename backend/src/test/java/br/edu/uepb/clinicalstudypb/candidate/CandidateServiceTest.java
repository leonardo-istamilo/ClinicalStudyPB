package br.edu.uepb.clinicalstudypb.candidate;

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
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CandidateServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock CandidateRepository candidateRepository;
    @InjectMocks CandidateService candidateService;

    private Study study() {
        Study s = new Study();
        s.setId(UUID.randomUUID());
        s.setTitle("Estudo");
        when(studyRepository.findById(s.getId())).thenReturn(Optional.of(s));
        when(studyRepository.existsById(s.getId())).thenReturn(true);
        return s;
    }

    private Candidate candidate(Study study, String code, String name) {
        Candidate c = new Candidate();
        c.setId(UUID.randomUUID());
        c.setStudy(study);
        c.setCode(code);
        c.setName(name);
        c.setStatus(CandidateStatus.CADASTRADO);
        c.setCreatedAt(Instant.parse("2026-10-01T10:00:00Z"));
        return c;
    }

    @Test
    @DisplayName("cadastra com status CADASTRADO, identificador em maiúsculas e nome aparado")
    void createNormalizesAndSetsInitialStatus() {
        Study s = study();
        when(candidateRepository.save(any(Candidate.class))).thenAnswer(i -> i.getArgument(0));

        CandidateResponse res = candidateService.create(s.getId(),
                new CandidateRequest("cand-001", "  Maria Fictícia  "));

        ArgumentCaptor<Candidate> saved = ArgumentCaptor.forClass(Candidate.class);
        verify(candidateRepository).save(saved.capture());
        assertThat(saved.getValue().getStudy()).isSameAs(s);
        assertThat(saved.getValue().getCode()).isEqualTo("CAND-001");
        assertThat(saved.getValue().getName()).isEqualTo("Maria Fictícia");
        assertThat(saved.getValue().getStatus()).isEqualTo(CandidateStatus.CADASTRADO);
        verify(candidateRepository).existsByStudyIdAndCode(s.getId(), "CAND-001");
        assertThat(res.studyId()).isEqualTo(s.getId());
        assertThat(res.code()).isEqualTo("CAND-001");
        assertThat(res.name()).isEqualTo("Maria Fictícia");
        assertThat(res.status()).isEqualTo(CandidateStatus.CADASTRADO);
    }

    @Test
    @DisplayName("identificador repetido no mesmo estudo devolve 409")
    void createDuplicatedCode() {
        Study s = study();
        when(candidateRepository.existsByStudyIdAndCode(s.getId(), "CAND-001")).thenReturn(true);

        assertThatThrownBy(() -> candidateService.create(s.getId(), new CandidateRequest("cand-001", "Outro Nome")))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("CAND-001");
        verify(candidateRepository).existsByStudyIdAndCode(s.getId(), "CAND-001");
        verify(candidateRepository, never()).save(any());
    }

    @Test
    void createStudyNotFound() {
        UUID id = UUID.randomUUID();
        when(studyRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> candidateService.create(id, new CandidateRequest("CAND-001", "Maria")))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(candidateRepository, never()).existsByStudyIdAndCode(any(), any());
        verify(candidateRepository, never()).save(any());
    }

    @Test
    void listReturnsCandidatesOfStudy() {
        Study s = study();
        when(candidateRepository.findByStudyIdOrderByCodeAsc(s.getId())).thenReturn(List.of(
                candidate(s, "CAND-001", "Maria"), candidate(s, "CAND-002", "João")));

        List<CandidateResponse> res = candidateService.list(s.getId());

        assertThat(res).extracting(CandidateResponse::code).containsExactly("CAND-001", "CAND-002");
    }

    @Test
    void listStudyNotFound() {
        UUID id = UUID.randomUUID();
        when(studyRepository.existsById(id)).thenReturn(false);

        assertThatThrownBy(() -> candidateService.list(id)).isInstanceOf(ResourceNotFoundException.class);
        verify(candidateRepository, never()).findByStudyIdOrderByCodeAsc(any());
    }

    @Test
    void getReturnsCandidate() {
        Study s = study();
        Candidate c = candidate(s, "CAND-001", "Maria");
        when(candidateRepository.findByIdAndStudyId(c.getId(), s.getId())).thenReturn(Optional.of(c));

        CandidateResponse res = candidateService.get(s.getId(), c.getId());

        assertThat(res.id()).isEqualTo(c.getId());
        assertThat(res.status()).isEqualTo(CandidateStatus.CADASTRADO);
    }

    @Test
    @DisplayName("candidato de outro estudo (ou inexistente) devolve 404")
    void getNotFound() {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(candidateRepository.findByIdAndStudyId(candidateId, studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> candidateService.get(studyId, candidateId))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("Candidate.onCreate preenche createdAt só se ainda estiver nulo")
    void onCreateSetsTimestamp() {
        Candidate c = new Candidate();
        c.onCreate();
        assertThat(c.getCreatedAt()).isNotNull();

        Instant fixed = Instant.parse("2026-01-01T00:00:00Z");
        c.setCreatedAt(fixed);
        c.onCreate();
        assertThat(c.getCreatedAt()).isEqualTo(fixed);
    }
}
