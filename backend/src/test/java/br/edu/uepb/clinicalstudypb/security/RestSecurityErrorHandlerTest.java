package br.edu.uepb.clinicalstudypb.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;

import static org.assertj.core.api.Assertions.assertThat;

class RestSecurityErrorHandlerTest {

    private final RestSecurityErrorHandler handler =
            new RestSecurityErrorHandler(new ObjectMapper().findAndRegisterModules());

    @Test
    void commenceReturns401Json() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/users");
        MockHttpServletResponse res = new MockHttpServletResponse();

        handler.commence(req, res, new BadCredentialsException("x"));

        assertThat(res.getStatus()).isEqualTo(401);
        assertThat(res.getContentType()).startsWith("application/json");
        assertThat(res.getContentAsString(java.nio.charset.StandardCharsets.UTF_8))
                .contains("\"status\":401").contains("/api/users");
    }

    @Test
    void handleReturns403Json() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest("DELETE", "/api/users/1");
        MockHttpServletResponse res = new MockHttpServletResponse();

        handler.handle(req, res, new AccessDeniedException("negado"));

        assertThat(res.getStatus()).isEqualTo(403);
        assertThat(res.getContentAsString(java.nio.charset.StandardCharsets.UTF_8))
                .contains("\"status\":403").contains("Acesso negado");
    }
}
