package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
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
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** RF17: somente COORDENADOR vincula o usuário PARTICIPANTE ao participante incluído. */
@WebMvcTest(controllers = IncludedParticipantController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class IncludedParticipantLinkApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/included-participants/{participantId}/user";

    @MockBean
    protected IncludedParticipantService includedParticipantService;

    private final UUID studyId = UUID.randomUUID();
    private final UUID participantId = UUID.randomUUID();
    private final UUID userId = UUID.randomUUID();

    private String body() throws Exception {
        return json(Map.of("userId", userId));
    }

    @Test
    void coordinatorLinksUser() throws Exception {
        when(includedParticipantService.linkUser(studyId, participantId, userId)).thenReturn(
                new IncludedParticipantResponse(participantId, studyId, UUID.randomUUID(),
                        Instant.parse("2026-11-08T10:00:00Z"), userId, null));

        mvc.perform(put(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(body()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(participantId.toString()))
                .andExpect(jsonPath("$.userId").value(userId.toString()));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR", "PARTICIPANTE"})
    void otherRolesCannotLinkUsers(Role role) throws Exception {
        mvc.perform(put(URL, studyId, participantId).header("Authorization", bearer(role))
                        .contentType(MediaType.APPLICATION_JSON).content(body()))
                .andExpect(status().isForbidden());

        verifyNoInteractions(includedParticipantService);
    }

    @Test
    void withoutTokenCannotLinkUsers() throws Exception {
        mvc.perform(put(URL, studyId, participantId).contentType(MediaType.APPLICATION_JSON).content(body()))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(includedParticipantService);
    }

    @Test
    void missingUserIdReturns400() throws Exception {
        mvc.perform(put(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.userId").value("Usuário é obrigatório"));

        verifyNoInteractions(includedParticipantService);
    }

    @Test
    void mapsServiceErrors() throws Exception {
        String token = bearer(Role.COORDENADOR);
        when(includedParticipantService.linkUser(studyId, participantId, userId))
                .thenThrow(new ResourceNotFoundException("Usuário não encontrado"))
                .thenThrow(new ConflictException("O participante já está vinculado a outro usuário"))
                .thenThrow(new BusinessException("Somente usuários com perfil PARTICIPANTE podem ser vinculados"));

        mvc.perform(put(URL, studyId, participantId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(body()))
                .andExpect(status().isNotFound());
        mvc.perform(put(URL, studyId, participantId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(body()))
                .andExpect(status().isConflict());
        mvc.perform(put(URL, studyId, participantId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(body()))
                .andExpect(status().isUnprocessableEntity());
    }
}
