package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.candidate.CandidateRepository;
import br.edu.uepb.clinicalstudypb.candidate.CandidateStatus;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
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
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudyIndicatorsServiceTest {

    @Mock StudyRepository studyRepository;
    @Mock CandidateRepository candidateRepository;
    @Mock IncludedParticipantRepository participantRepository;
    @Mock ScheduledVisitRepository scheduledVisitRepository;
    @Mock StudyAccessService studyAccessService;

    private final Clock fixedClock = Clock.fixed(Instant.parse("2026-12-01T12:00:00Z"), ZoneOffset.UTC);

    private StudyIndicatorsService service() {
        return new StudyIndicatorsService(
                studyRepository, candidateRepository, participantRepository,
                scheduledVisitRepository, studyAccessService, fixedClock);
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

    private void stubParticipation(UUID studyId, long total, long withdrawn) {
        var counts = mock(IncludedParticipantRepository.ParticipationCounts.class);
        when(counts.getTotal()).thenReturn(total);
        when(counts.getWithdrawn()).thenReturn(withdrawn);
        when(participantRepository.countParticipationByStudyId(studyId)).thenReturn(counts);
    }

    @Test
    void returnsZeroedIndicatorsWhenStudyHasNoRecords() {
        UUID studyId = UUID.randomUUID();
        Authentication auth = mock(Authentication.class);
        Study study = new Study();
        study.setId(studyId);
        study.setParticipantLimit(20);

        when(studyRepository.findById(studyId)).thenReturn(Optional.of(study));
        when(candidateRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of());
        stubParticipation(studyId, 0, 0);
        when(scheduledVisitRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of());

        StudyIndicatorsResponse response = service().getIndicators(studyId, auth);

        assertThat(response.studyId()).isEqualTo(studyId);
        assertThat(response.generatedAt()).isEqualTo(Instant.parse("2026-12-01T12:00:00Z"));
        assertThat(response.candidates().total()).isZero();
        assertThat(response.candidates().byStatus()).containsEntry(CandidateStatus.CADASTRADO, 0L);
        assertThat(response.participants().limit()).isEqualTo(20);
        assertThat(response.participants().totalIncluded()).isZero();
        assertThat(response.participants().active()).isZero();
        assertThat(response.participants().withdrawn()).isZero();
        assertThat(response.participants().remainingSlots()).isEqualTo(20);
        assertThat(response.participants().occupancyRate()).isZero();
        assertThat(response.visits().total()).isZero();
        assertThat(response.visits().attendanceRate()).isZero();
    }

    @Test
    void computesRatesAndAggregatesAccurately() {
        UUID studyId = UUID.randomUUID();
        Authentication auth = mock(Authentication.class);
        Study study = new Study();
        study.setId(studyId);
        study.setParticipantLimit(10);

        when(studyRepository.findById(studyId)).thenReturn(Optional.of(study));
        when(candidateRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of(
                candidateCount(CandidateStatus.CADASTRADO, 12L)
        ));
        stubParticipation(studyId, 5, 1);
        when(scheduledVisitRepository.countByStudyIdGroupByStatus(studyId)).thenReturn(List.of(
                visitCount(ScheduledVisitStatus.REALIZADA, 3L),
                visitCount(ScheduledVisitStatus.AUSENTE, 1L),
                visitCount(ScheduledVisitStatus.AGENDADA, 2L),
                visitCount(ScheduledVisitStatus.CANCELADA, 1L)
        ));

        StudyIndicatorsResponse response = service().getIndicators(studyId, auth);

        assertThat(response.candidates().total()).isEqualTo(12L);
        assertThat(response.candidates().byStatus()).containsEntry(CandidateStatus.CADASTRADO, 12L);
        assertThat(response.participants().totalIncluded()).isEqualTo(5L);
        assertThat(response.participants().active()).isEqualTo(4L);
        assertThat(response.participants().withdrawn()).isEqualTo(1L);
        assertThat(response.participants().remainingSlots()).isEqualTo(5);
        assertThat(response.participants().occupancyRate()).isEqualTo(50.0);

        assertThat(response.visits().total()).isEqualTo(7L);
        assertThat(response.visits().completed()).isEqualTo(3L);
        assertThat(response.visits().absent()).isEqualTo(1L);
        assertThat(response.visits().scheduled()).isEqualTo(2L);
        assertThat(response.visits().cancelled()).isEqualTo(1L);
        // 3 realizadas / (3 realizadas + 1 ausente) = 75.0%
        assertThat(response.visits().attendanceRate()).isEqualTo(75.0);
    }

    @ParameterizedTest
    @CsvSource({"4, 0, 6, 40.0", "10, 0, 0, 100.0", "10, 2, 0, 100.0", "12, 2, 0, 120.0"})
    void derivesCapacityFromAllInclusions(long included, long withdrawn, long slots, double rate) {
        UUID studyId = UUID.randomUUID();
        Study study = new Study();
        study.setParticipantLimit(10);
        when(studyRepository.findById(studyId)).thenReturn(Optional.of(study));
        stubParticipation(studyId, included, withdrawn);

        var indicators = service().getIndicators(studyId, mock(Authentication.class)).participants();

        assertThat(indicators.totalIncluded()).isEqualTo(included);
        assertThat(indicators.active()).isEqualTo(included - withdrawn);
        assertThat(indicators.withdrawn()).isEqualTo(withdrawn);
        assertThat(indicators.remainingSlots()).isEqualTo(slots);
        assertThat(indicators.occupancyRate()).isEqualTo(rate);
    }

    @Test
    void enforcesStudyAccessAndNotFound() {
        UUID studyId = UUID.randomUUID();
        Authentication auth = mock(Authentication.class);
        doThrow(new AccessDeniedException("Sem vínculo")).when(studyAccessService).requireAccess(studyId, auth);

        assertThatThrownBy(() -> service().getIndicators(studyId, auth))
                .isInstanceOf(AccessDeniedException.class);
        verifyNoInteractions(studyRepository, candidateRepository, participantRepository, scheduledVisitRepository);
    }

    @Test
    void throwsNotFoundWhenStudyDoesNotExist() {
        UUID studyId = UUID.randomUUID();
        Authentication auth = mock(Authentication.class);
        when(studyRepository.findById(studyId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service().getIndicators(studyId, auth))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
