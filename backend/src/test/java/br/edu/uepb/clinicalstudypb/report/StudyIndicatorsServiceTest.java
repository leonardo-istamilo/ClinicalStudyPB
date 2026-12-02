package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.candidate.CandidateRepository;
import br.edu.uepb.clinicalstudypb.candidate.CandidateStatus;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudyIndicatorsServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock CandidateRepository candidateRepository;
    @Mock IncludedParticipantRepository participantRepository;
    @Mock ScheduledVisitRepository visitRepository;
    @Mock StudyAccessService studyAccessService;
    @Mock Authentication authentication;

    private StudyIndicatorsService service;
    private final UUID studyId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        service = new StudyIndicatorsService(studyRepository, candidateRepository, participantRepository,
                visitRepository, studyAccessService, Clock.fixed(Instant.parse("2026-12-01T12:00:00Z"), ZoneOffset.UTC));
    }

    @Test
    void returnsZeroedIndicatorsWhenStudyHasNoRecords() {
        Study study = new Study();
        study.setId(studyId);
        study.setParticipantLimit(20);

        when(studyRepository.findById(studyId)).thenReturn(Optional.of(study));
        when(candidateRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of());
        when(participantRepository.countActiveByStudyId(studyId)).thenReturn(0L);
        when(participantRepository.countWithdrawnByStudyId(studyId)).thenReturn(0L);
        when(visitRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of());

        StudyIndicatorsResponse result = service.getIndicators(studyId, authentication);

        assertThat(result.candidates().total()).isZero();
        assertThat(result.participants().totalIncluded()).isZero();
        assertThat(result.participants().remainingSlots()).isEqualTo(20);
        assertThat(result.participants().occupancyRate()).isZero();
        assertThat(result.visits().total()).isZero();
        assertThat(result.visits().attendanceRate()).isZero();
        verify(studyAccessService).requireAccess(studyId, authentication);
    }

    @Test
    void aggregatesCandidatesParticipantsAndVisitsCorrectly() {
        Study study = new Study();
        study.setId(studyId);
        study.setParticipantLimit(10);

        when(studyRepository.findById(studyId)).thenReturn(Optional.of(study));
        when(candidateRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of(
                candidateCount(CandidateStatus.CADASTRADO, 4L),
                candidateCount(CandidateStatus.INCLUIDO, 6L)));
        when(participantRepository.countActiveByStudyId(studyId)).thenReturn(5L);
        when(participantRepository.countWithdrawnByStudyId(studyId)).thenReturn(1L);
        when(visitRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of(
                visitCount(ScheduledVisitStatus.REALIZADA, 3L),
                visitCount(ScheduledVisitStatus.AUSENTE, 1L),
                visitCount(ScheduledVisitStatus.AGENDADA, 4L)));

        StudyIndicatorsResponse result = service.getIndicators(studyId, authentication);

        assertThat(result.candidates().total()).isEqualTo(10L);
        assertThat(result.participants().totalIncluded()).isEqualTo(6L);
        assertThat(result.participants().active()).isEqualTo(5L);
        assertThat(result.participants().withdrawn()).isEqualTo(1L);
        assertThat(result.participants().remainingSlots()).isEqualTo(5L);
        assertThat(result.participants().occupancyRate()).isEqualTo(50.0);
        assertThat(result.visits().total()).isEqualTo(8L);
        assertThat(result.visits().completed()).isEqualTo(3L);
        assertThat(result.visits().absent()).isEqualTo(1L);
        assertThat(result.visits().scheduled()).isEqualTo(4L);
        assertThat(result.visits().attendanceRate()).isEqualTo(75.0);
    }

    @Test
    void enforcesStudyAccessRules() {
        doThrow(new AccessDeniedException("Usuário sem vínculo com o estudo"))
                .when(studyAccessService).requireAccess(studyId, authentication);

        assertThatThrownBy(() -> service.getIndicators(studyId, authentication))
                .isInstanceOf(AccessDeniedException.class);
        verifyNoInteractions(studyRepository, candidateRepository, participantRepository, visitRepository);
    }

    private CandidateRepository.CandidateStatusCount candidateCount(CandidateStatus status, long total) {
        return new CandidateRepository.CandidateStatusCount() {
            @Override public CandidateStatus getStatus() { return status; }
            @Override public long getTotal() { return total; }
        };
    }

    private ScheduledVisitRepository.VisitStatusCount visitCount(ScheduledVisitStatus status, long total) {
        return new ScheduledVisitRepository.VisitStatusCount() {
            @Override public ScheduledVisitStatus getStatus() { return status; }
            @Override public long getTotal() { return total; }
        };
    }
}
