package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** GET da listagem de participantes incluídos: COORDENADOR e PESQUISADOR consultam; demais perfis e anônimos são barrados. */
@WebMvcTest(controllers = IncludedParticipantController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class IncludedParticipantListApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/included-participants";

    @MockBean
    protected IncludedParticipantService includedParticipantService;

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"COORDENADOR", "PESQUISADOR"})
    void coordinatorAndResearcherCanListIncludedParticipants(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID firstCandidate = UUID.randomUUID();
        UUID secondCandidate = UUID.randomUUID();
        when(includedParticipantService.listByStudy(studyId)).thenReturn(List.of(
                new IncludedParticipantResponse(UUID.randomUUID(), studyId, firstCandidate,
                        Instant.parse("2026-11-08T10:00:00Z")),
                new IncludedParticipantResponse(UUID.randomUUID(), studyId, secondCandidate,
                        Instant.parse("2026-11-08T11:00:00Z"))));

        mvc.perform(get(URL, studyId).header("Authorization", bearer(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].studyId").value(studyId.toString()))
                .andExpect(jsonPath("$[0].candidateId").value(firstCandidate.toString()))
                .andExpect(jsonPath("$[0].includedAt").exists())
                .andExpect(jsonPath("$[1].candidateId").value(secondCandidate.toString()));
    }

    @Test
    void studyWithoutInclusionsReturnsEmptyList() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(includedParticipantService.listByStudy(studyId)).thenReturn(List.of());

        mvc.perform(get(URL, studyId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotListIncludedParticipants(Role role) throws Exception {
        mvc.perform(get(URL, UUID.randomUUID()).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(includedParticipantService);
    }

    @Test
    void withoutTokenCannotListIncludedParticipants() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID()))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(includedParticipantService);
    }

    @Test
    void studyNotFoundReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(includedParticipantService.listByStudy(studyId))
                .thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mvc.perform(get(URL, studyId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Estudo não encontrado"));
    }
}
