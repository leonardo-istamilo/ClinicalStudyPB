package br.edu.uepb.clinicalstudypb.report;

import br.edu.uepb.clinicalstudypb.candidate.*;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.study.StudyRepository;
import br.edu.uepb.clinicalstudypb.visit.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudyRecruitmentReportServiceTest {
    @Mock StudyRepository studies;
    @Mock CandidateRepository candidates;
    @Mock CandidateEvaluationRepository evaluations;
    @Mock CandidateConsentRepository consents;
    @Mock IncludedParticipantRepository participants;
    @Mock PlannedVisitRepository plannedVisits;
    @Mock ScheduledVisitRepository scheduledVisits;
    @Mock StudyAccessService access;
    @Mock Authentication authentication;
    private StudyRecruitmentReportService service;
    private final UUID studyId = UUID.randomUUID();

    @BeforeEach void setUp() {
        service = new StudyRecruitmentReportService(studies, candidates, evaluations, consents, participants,
                plannedVisits, scheduledVisits, access,
                Clock.fixed(Instant.parse("2026-11-27T12:00:00Z"), ZoneOffset.UTC));
    }

    @Test void consolidatesStudyDataAndReturnsEmptyCountersWhenStudyHasNoActivity() {
        when(studies.existsById(studyId)).thenReturn(true);
        when(candidates.findByStudyIdOrderByCodeAsc(studyId)).thenReturn(List.of());
        when(participants.findByStudyIdOrderByIncludedAtAscIdAsc(studyId)).thenReturn(List.of());
        when(plannedVisits.findByStudyIdOrderByVisitOrderAsc(studyId)).thenReturn(List.of());
        when(scheduledVisits.findByStudyIdOrderByScheduledAtAscIdAsc(studyId)).thenReturn(List.of());

        StudyRecruitmentReportResponse result = service.generate(studyId, authentication);

        assertThat(result.studyId()).isEqualTo(studyId);
        assertThat(result.generatedAt()).isEqualTo(Instant.parse("2026-11-27T12:00:00Z"));
        assertThat(result.recruitment().candidates()).isZero();
        assertThat(result.recruitment().activeParticipants()).isZero();
        assertThat(result.followUp().scheduledVisits()).isZero();
        assertThat(result.visitsByProtocol()).isEmpty();
        verify(access).requireAccess(studyId, authentication);
    }
}
