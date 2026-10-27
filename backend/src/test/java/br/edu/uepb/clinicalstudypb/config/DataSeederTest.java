package br.edu.uepb.clinicalstudypb.config;

import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import io.swagger.v3.oas.models.OpenAPI;
import org.junit.jupiter.api.Test;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DataSeederTest {

    private final UserRepository repo = mock(UserRepository.class);
    private final PasswordEncoder encoder = mock(PasswordEncoder.class);

    @Test
    void createsOneUserPerRoleWhenMissing() {
        when(repo.existsByEmail(anyString())).thenReturn(false);
        when(encoder.encode("Senha@123")).thenReturn("HASH");

        new DataSeeder(repo, encoder, "Senha@123").run(new DefaultApplicationArguments());

        verify(repo, times(4)).save(any(User.class));
    }

    @Test
    void doesNotDuplicateExistingUsers() {
        when(repo.existsByEmail(anyString())).thenReturn(true);

        new DataSeeder(repo, encoder, "Senha@123").run(new DefaultApplicationArguments());

        verify(repo, never()).save(any(User.class));
    }

    @Test
    void openApiDeclaresBearerScheme() {
        OpenAPI api = new OpenApiConfig().openAPI();

        assertThat(api.getInfo().getTitle()).isEqualTo("ClinicalStudyPB API");
        assertThat(api.getComponents().getSecuritySchemes()).containsKey("bearerAuth");
    }
}
