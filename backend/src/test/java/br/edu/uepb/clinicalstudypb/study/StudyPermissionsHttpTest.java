package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import br.edu.uepb.clinicalstudypb.visit.VisitQaDatabaseSupport;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Task 3871: perfil + vínculo no estudo, sem simular segurança, serviço ou banco. */
@EnabledIfEnvironmentVariable(named = "RUN_RF15_DB_TESTS", matches = "true")
class StudyPermissionsHttpTest extends VisitQaDatabaseSupport {
    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR"})
    void outsidersCannotReadOrMutateAnyStudyResourceOrListIt(Role role) throws Exception {
        var owner = user(Role.PESQUISADOR);
        var study = study(owner);
        var outsider = user(role);
        var participant = participant(study);
        var visit = visit(study, participant, 1, ScheduledVisitStatus.AGENDADA, "2030-01-01T10:00:00Z");
        String token = bearer(outsider);
        String base = "/api/studies/" + study.getId();
        for (String path : new String[]{base, base + "/candidates", base + "/visits", base + "/criteria",
                base + "/included-participants", base + "/scheduled-visits",
                base + "/scheduled-visits/" + visit.getId() + "/results",
                base + "/scheduled-visits/" + visit.getId() + "/status-history",
                base + "/included-participants/" + participant.getId() + "/history",
                base + "/included-participants/" + participant.getId() + "/withdrawal", base + "/team"}) {
            mvc.perform(get(path).header("Authorization", token)).andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.visits").doesNotExist()).andExpect(jsonPath("$.content").doesNotExist());
        }
        mvc.perform(get("/api/studies").header("Authorization", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(post(base + "/scheduled-visits").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("includedParticipantId", participant.getId(),
                                "plannedVisitId", visit.getPlannedVisit().getId(), "scheduledAt", Instant.now().plusSeconds(86400).toString()))))
                .andExpect(status().isForbidden());
        mvc.perform(patch(base + "/scheduled-visits/" + visit.getId() + "/status").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"REALIZADA\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(post(base + "/included-participants/" + participant.getId() + "/withdrawal").header("Authorization", token))
                .andExpect(status().isForbidden());
        mvc.perform(put(base + "/team").header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", outsider.getEmail()))))
                .andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("select status from scheduled_visits where id = ?", String.class, visit.getId())).isEqualTo("AGENDADA");
        assertThat(jdbc.queryForObject("select withdrawn_at from included_participants where id = ?", Object.class, participant.getId())).isNull();
        assertThat(jdbc.queryForObject("select count(*) from study_team where study_id = ?", Integer.class, study.getId())).isZero();
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR"})
    void managerCanGrantIdempotentlyAndRevocationAppliesToExistingToken(Role managerRole) throws Exception {
        var owner = user(Role.PESQUISADOR);
        var study = study(owner);
        var coordinator = user(Role.COORDENADOR);
        var manager = managerRole == Role.ADMIN ? user(Role.ADMIN) : owner;
        String base = "/api/studies/" + study.getId();
        String token = bearer(coordinator);
        for (int repeat = 0; repeat < 2; repeat++) {
            mvc.perform(put(base + "/team").header("Authorization", bearer(manager)).contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(Map.of("email", coordinator.getEmail().toUpperCase()))))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.userId").value(coordinator.getId().toString()))
                    .andExpect(jsonPath("$.passwordHash").doesNotExist());
        }
        assertThat(jdbc.queryForObject("select count(*) from study_team where study_id = ? and user_id = ?", Integer.class,
                study.getId(), coordinator.getId())).isEqualTo(1);
        mvc.perform(get(base + "/team").header("Authorization", bearer(manager))).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
        mvc.perform(get("/api/studies").header("Authorization", token)).andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1)).andExpect(jsonPath("$.content[0].id").value(study.getId().toString()));
        mvc.perform(get(base + "/included-participants").header("Authorization", token)).andExpect(status().isOk());
        mvc.perform(get(base + "/team").header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(delete(base + "/team/" + coordinator.getId()).header("Authorization", bearer(manager))).andExpect(status().isNoContent());
        mvc.perform(get(base + "/included-participants").header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(get("/api/studies").header("Authorization", token)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void linkedResearcherCanReadHistoryButCannotManageTeamOrTakeOverStudy() throws Exception {
        var owner = user(Role.PESQUISADOR);
        var study = study(owner);
        var researcher = member(study, Role.PESQUISADOR);
        var participant = participant(study);
        String base = "/api/studies/" + study.getId();
        mvc.perform(get(base + "/included-participants/" + participant.getId() + "/history").header("Authorization", bearer(researcher)))
                .andExpect(status().isOk());
        mvc.perform(get(base + "/team").header("Authorization", bearer(researcher))).andExpect(status().isForbidden());
        mvc.perform(put(base + "/team").header("Authorization", bearer(researcher)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", researcher.getEmail())))).andExpect(status().isForbidden());
        mvc.perform(put(base).header("Authorization", bearer(researcher)).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void teamRejectsParticipantsInactiveUsersAndMissingOrInvalidData() throws Exception {
        var owner = user(Role.PESQUISADOR);
        var study = study(owner);
        var participant = user(Role.PARTICIPANTE);
        var inactive = user(Role.COORDENADOR);
        jdbc.update("update users set active = false where id = ?", inactive.getId());
        String base = "/api/studies/" + study.getId() + "/team";
        mvc.perform(put(base).header("Authorization", bearer(owner)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", participant.getEmail())))).andExpect(status().isUnprocessableEntity());
        mvc.perform(put(base).header("Authorization", bearer(owner)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", inactive.getEmail())))).andExpect(status().isNotFound());
        mvc.perform(put(base).header("Authorization", bearer(owner)).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"inválido\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get(base)).andExpect(status().isUnauthorized());
        mvc.perform(delete(base + "/" + owner.getId()).header("Authorization", bearer(owner))).andExpect(status().isUnprocessableEntity());
        mvc.perform(get("/api/studies/" + UUID.randomUUID()).header("Authorization", bearer(owner))).andExpect(status().isNotFound());
    }

    @Test
    void participantPortalReturnsOnlyTheAuthenticatedParticipantsData() throws Exception {
        var study = study(user(Role.PESQUISADOR));
        var otherStudy = study(user(Role.PESQUISADOR));
        var personA = user(Role.PARTICIPANTE);
        var personB = user(Role.PARTICIPANTE);
        var includedA = participant(study);
        var includedB = participant(study);
        var includedOther = participant(otherStudy);
        jdbc.update("update included_participants set user_id = ? where id = ?", personA.getId(), includedA.getId());
        jdbc.update("update included_participants set user_id = ? where id = ?", personB.getId(), includedB.getId());
        jdbc.update("update included_participants set user_id = ? where id = ?", personB.getId(), includedOther.getId());
        var visitA = visit(study, includedA, 1, ScheduledVisitStatus.AGENDADA, Instant.now().plusSeconds(86400).toString());
        var visitB = visit(study, includedB, 2, ScheduledVisitStatus.REALIZADA, "2026-01-01T10:00:00Z");
        String studies = mvc.perform(get("/api/me/studies").header("Authorization", bearer(personA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andReturn().getResponse().getContentAsString();
        assertThat(studies).contains(study.getId().toString()).doesNotContain(otherStudy.getId().toString(), includedB.getId().toString());
        String visits = mvc.perform(get("/api/me/visits").header("Authorization", bearer(personA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.upcoming.length()").value(1))
                .andExpect(jsonPath("$.history.length()").value(0))
                .andReturn().getResponse().getContentAsString();
        assertThat(visits).contains(visitA.getId().toString()).doesNotContain(visitB.getId().toString(), includedB.getId().toString());
        mvc.perform(get("/api/me/visits").param("studyId", otherStudy.getId().toString()).header("Authorization", bearer(personA)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.upcoming").isEmpty()).andExpect(jsonPath("$.history").isEmpty());
        mvc.perform(get("/api/studies/" + study.getId() + "/included-participants/" + includedA.getId() + "/history")
                .header("Authorization", bearer(personA))).andExpect(status().isForbidden());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR", "COORDENADOR"})
    void professionalRolesCannotUseParticipantPortal(Role role) throws Exception {
        String token = bearer(user(role));
        mvc.perform(get("/api/me/studies").header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(get("/api/me/visits").header("Authorization", token)).andExpect(status().isForbidden());
    }

    @Test
    void studyMembershipDoesNotElevateProfilePermissions() throws Exception {
        var owner = user(Role.PESQUISADOR);
        var study = study(owner);
        var coordinator = member(study, Role.COORDENADOR);
        var participant = participant(study);
        var performed = visit(study, participant, 1, ScheduledVisitStatus.REALIZADA, "2026-01-01T10:00:00Z");
        var activity = activity(performed, 1);
        String base = "/api/studies/" + study.getId();
        mvc.perform(post(base + "/scheduled-visits/" + performed.getId() + "/results").header("Authorization", bearer(coordinator))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("visitActivityId", activity.getId(), "resultValue", "Fictício"))))
                .andExpect(status().isForbidden());
        mvc.perform(post(base + "/included-participants/" + participant.getId() + "/withdrawal").header("Authorization", bearer(owner)))
                .andExpect(status().isForbidden());
        mvc.perform(post(base + "/scheduled-visits").header("Authorization", bearer(owner)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("includedParticipantId", participant.getId(), "plannedVisitId", performed.getPlannedVisit().getId(),
                                "scheduledAt", Instant.now().plusSeconds(86400).toString())))).andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("select count(*) from visit_evaluation_results where scheduled_visit_id = ?", Integer.class, performed.getId())).isZero();
    }

    @Test
    void researcherCannotCreateStudyUnderAnotherUsersIdentity() throws Exception {
        var actor = user(Role.PESQUISADOR);
        var other = user(Role.PESQUISADOR);
        mvc.perform(post("/api/studies").header("Authorization", bearer(actor)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("title", "Tentativa fictícia", "objective", "Não deve criar",
                                "responsibleId", other.getId(), "startDate", "2030-01-01", "endDate", "2030-02-01", "participantLimit", 3))))
                .andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("select count(*) from studies where responsible_id = ?", Integer.class, other.getId())).isZero();
    }
}
