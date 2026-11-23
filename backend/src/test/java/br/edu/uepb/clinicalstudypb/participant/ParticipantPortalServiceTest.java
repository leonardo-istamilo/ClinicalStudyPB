package br.edu.uepb.clinicalstudypb.participant;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyStatus;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import br.edu.uepb.clinicalstudypb.visit.PlannedVisit;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisit;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** RF17/RF18: consultas do participante autenticado (Meus Estudos, próximas visitas e histórico). */
@ExtendWith(MockitoExtension.class)
class ParticipantPortalServiceTest {

    private static final Instant NOW = Instant.parse("2026-11-22T12:00:00Z");

    @Mock UserRepository userRepository;
    @Mock IncludedParticipantRepository participantRepository;
    @Mock ScheduledVisitRepository visitRepository;

    private ParticipantPortalService service;
    private User user;
    private Study study;
    private IncludedParticipant participant;

    @BeforeEach
    void setUp() {
        service = new ParticipantPortalService(userRepository, participantRepository, visitRepository,
                Clock.fixed(NOW, ZoneOffset.UTC));
        user = TestData.user(Role.PARTICIPANTE, true);
        study = study("Estudo A");
        participant = participant(study, "2026-11-01T10:00:00Z");
    }

    private void stubUser() {
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
    }

    private Study study(String title) {
        Study s = new Study();
        s.setId(UUID.randomUUID());
        s.setTitle(title);
        s.setObjective("Objetivo fictício");
        s.setStatus(StudyStatus.EXECUCAO);
        s.setStartDate(LocalDate.parse("2026-10-01"));
        s.setEndDate(LocalDate.parse("2027-10-01"));
        s.setParticipantLimit(10);
        return s;
    }

    private IncludedParticipant participant(Study s, String includedAt) {
        IncludedParticipant p = new IncludedParticipant();
        p.setId(UUID.randomUUID());
        p.setStudy(s);
        p.setUser(user);
        p.setIncludedAt(Instant.parse(includedAt));
        return p;
    }

    private ScheduledVisit visit(Study s, String name, ScheduledVisitStatus status, String at) {
        PlannedVisit planned = new PlannedVisit();
        planned.setId(UUID.randomUUID());
        planned.setStudy(s);
        planned.setName(name);
        ScheduledVisit v = new ScheduledVisit();
        v.setId(UUID.randomUUID());
        v.setStudy(s);
        v.setIncludedParticipant(participant);
        v.setPlannedVisit(planned);
        v.setStatus(status);
        v.setScheduledAt(Instant.parse(at));
        return v;
    }

    // ---------- Meus Estudos ----------

    @Test
    void myStudiesReturnsStudiesOfTheAuthenticatedUser() {
        stubUser();
        participant.setWithdrawnAt(null);
        when(participantRepository.findByUserIdOrderByIncludedAtDescIdDesc(user.getId()))
                .thenReturn(List.of(participant));

        List<MyStudyResponse> studies = service.myStudies(user.getEmail());

        assertThat(studies).hasSize(1);
        MyStudyResponse response = studies.get(0);
        assertThat(response.participantId()).isEqualTo(participant.getId());
        assertThat(response.studyId()).isEqualTo(study.getId());
        assertThat(response.title()).isEqualTo("Estudo A");
        assertThat(response.studyStatus()).isEqualTo(StudyStatus.EXECUCAO);
        assertThat(response.startDate()).isEqualTo(LocalDate.parse("2026-10-01"));
        assertThat(response.includedAt()).isEqualTo(Instant.parse("2026-11-01T10:00:00Z"));
        assertThat(response.withdrawn()).isFalse();
        assertThat(response.withdrawnAt()).isNull();
    }

    @Test
    void myStudiesFlagsWithdrawnParticipation() {
        stubUser();
        participant.setWithdrawnAt(Instant.parse("2026-11-15T09:00:00Z"));
        when(participantRepository.findByUserIdOrderByIncludedAtDescIdDesc(user.getId()))
                .thenReturn(List.of(participant));

        MyStudyResponse response = service.myStudies(user.getEmail()).get(0);

        assertThat(response.withdrawn()).isTrue();
        assertThat(response.withdrawnAt()).isEqualTo(Instant.parse("2026-11-15T09:00:00Z"));
    }

    @Test
    void myStudiesIsEmptyForParticipantWithoutStudies() {
        stubUser();
        when(participantRepository.findByUserIdOrderByIncludedAtDescIdDesc(user.getId())).thenReturn(List.of());

        assertThat(service.myStudies(user.getEmail())).isEmpty();
    }

    @Test
    void myStudiesRejectsUnknownAuthenticatedUser() {
        when(userRepository.findByEmail("ninguem@test.local")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.myStudies("ninguem@test.local"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Usuário autenticado não encontrado");
        verifyNoInteractions(participantRepository);
    }

    // ---------- Próximas visitas e histórico ----------

    @Test
    void separatesUpcomingVisitsFromHistory() {
        stubUser();
        ScheduledVisit soon = visit(study, "Visita 2", ScheduledVisitStatus.AGENDADA, "2026-11-25T10:00:00Z");
        ScheduledVisit later = visit(study, "Visita 3", ScheduledVisitStatus.AGENDADA, "2026-12-25T10:00:00Z");
        ScheduledVisit done = visit(study, "Visita 0", ScheduledVisitStatus.REALIZADA, "2026-11-05T10:00:00Z");
        ScheduledVisit missed = visit(study, "Visita 1", ScheduledVisitStatus.AUSENTE, "2026-11-12T10:00:00Z");
        ScheduledVisit cancelled = visit(study, "Visita 4", ScheduledVisitStatus.CANCELADA, "2026-12-30T10:00:00Z");
        when(visitRepository.findAllByParticipantUserId(user.getId()))
                .thenReturn(List.of(done, missed, soon, later, cancelled));

        MyVisitsResponse response = service.myVisits(user.getEmail(), null);

        assertThat(response.upcoming()).extracting(MyVisitResponse::plannedVisitName)
                .containsExactly("Visita 2", "Visita 3");
        assertThat(response.upcoming()).extracting(MyVisitResponse::status)
                .containsOnly(ScheduledVisitStatus.AGENDADA);
        assertThat(response.history()).extracting(MyVisitResponse::plannedVisitName)
                .containsExactly("Visita 4", "Visita 1", "Visita 0");
        assertThat(response.history()).extracting(MyVisitResponse::status)
                .containsExactly(ScheduledVisitStatus.CANCELADA, ScheduledVisitStatus.AUSENTE,
                        ScheduledVisitStatus.REALIZADA);
        MyVisitResponse first = response.upcoming().get(0);
        assertThat(first.scheduledVisitId()).isEqualTo(soon.getId());
        assertThat(first.studyId()).isEqualTo(study.getId());
        assertThat(first.studyTitle()).isEqualTo("Estudo A");
        assertThat(first.plannedVisitId()).isEqualTo(soon.getPlannedVisit().getId());
        assertThat(first.scheduledAt()).isEqualTo(Instant.parse("2026-11-25T10:00:00Z"));
    }

    @Test
    void overdueScheduledVisitGoesToHistoryWhileVisitAtExactlyNowIsUpcoming() {
        stubUser();
        ScheduledVisit overdue = visit(study, "Vencida", ScheduledVisitStatus.AGENDADA, "2026-11-20T10:00:00Z");
        ScheduledVisit now = visit(study, "Agora", ScheduledVisitStatus.AGENDADA, NOW.toString());
        when(visitRepository.findAllByParticipantUserId(user.getId())).thenReturn(List.of(overdue, now));

        MyVisitsResponse response = service.myVisits(user.getEmail(), null);

        assertThat(response.upcoming()).extracting(MyVisitResponse::plannedVisitName).containsExactly("Agora");
        assertThat(response.history()).extracting(MyVisitResponse::plannedVisitName).containsExactly("Vencida");
        assertThat(response.history().get(0).status()).isEqualTo(ScheduledVisitStatus.AGENDADA);
    }

    @Test
    void filtersByStudyWhenRequested() {
        stubUser();
        Study other = study("Estudo B");
        ScheduledVisit inA = visit(study, "Em A", ScheduledVisitStatus.AGENDADA, "2026-12-01T10:00:00Z");
        ScheduledVisit inB = visit(other, "Em B", ScheduledVisitStatus.AGENDADA, "2026-12-02T10:00:00Z");
        ScheduledVisit doneInB = visit(other, "Feita em B", ScheduledVisitStatus.REALIZADA, "2026-11-02T10:00:00Z");
        when(visitRepository.findAllByParticipantUserId(user.getId())).thenReturn(List.of(inA, inB, doneInB));

        MyVisitsResponse response = service.myVisits(user.getEmail(), other.getId());

        assertThat(response.upcoming()).extracting(MyVisitResponse::plannedVisitName).containsExactly("Em B");
        assertThat(response.history()).extracting(MyVisitResponse::plannedVisitName).containsExactly("Feita em B");
    }

    @Test
    void studyWithoutLinkReturnsNoVisits() {
        stubUser();
        ScheduledVisit inA = visit(study, "Em A", ScheduledVisitStatus.AGENDADA, "2026-12-01T10:00:00Z");
        when(visitRepository.findAllByParticipantUserId(user.getId())).thenReturn(List.of(inA));

        MyVisitsResponse response = service.myVisits(user.getEmail(), UUID.randomUUID());

        assertThat(response.upcoming()).isEmpty();
        assertThat(response.history()).isEmpty();
    }

    @Test
    void participantWithoutVisitsGetsEmptyLists() {
        stubUser();
        when(visitRepository.findAllByParticipantUserId(user.getId())).thenReturn(List.of());

        MyVisitsResponse response = service.myVisits(user.getEmail(), null);

        assertThat(response.upcoming()).isEmpty();
        assertThat(response.history()).isEmpty();
    }

    @Test
    void myVisitsRejectsUnknownAuthenticatedUser() {
        when(userRepository.findByEmail("ninguem@test.local")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.myVisits("ninguem@test.local", null))
                .isInstanceOf(ResourceNotFoundException.class);
        verifyNoInteractions(visitRepository);
    }
}
