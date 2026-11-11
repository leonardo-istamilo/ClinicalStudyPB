package br.edu.uepb.clinicalstudypb.auth;

import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtService jwtService;
    @InjectMocks AuthService authService;

    @Test
    @DisplayName("login com credenciais corretas devolve token Bearer e dados do usuário")
    void loginOk() {
        User user = TestData.user(Role.PESQUISADOR, true);
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Senha@123", "hash")).thenReturn(true);
        when(jwtService.generate(user)).thenReturn(new JwtService.GeneratedToken("tok", Instant.now()));

        LoginResponse res = authService.login(new LoginRequest("  PESQUISADOR@Test.Local ", "Senha@123"));

        assertThat(res.token()).isEqualTo("tok");
        assertThat(res.type()).isEqualTo("Bearer");
        assertThat(res.user().email()).isEqualTo(user.getEmail());
        assertThat(res.user().role()).isEqualTo(Role.PESQUISADOR);
    }

    @Test
    @DisplayName("login com e-mail inexistente falha com credenciais inválidas")
    void loginUnknownEmail() {
        when(userRepository.findByEmail(any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginRequest("x@test.local", "Senha@123")))
                .isInstanceOf(BadCredentialsException.class);
        verify(jwtService, never()).generate(any());
    }

    @Test
    @DisplayName("login de usuário inativo falha")
    void loginInactiveUser() {
        User user = TestData.user(Role.ADMIN, false);
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(any(), any())).thenReturn(true);

        assertThatThrownBy(() -> authService.login(new LoginRequest(user.getEmail(), "Senha@123")))
                .isInstanceOf(BadCredentialsException.class);
        verify(jwtService, never()).generate(any());
    }

    @Test
    @DisplayName("login com senha errada falha")
    void loginWrongPassword() {
        User user = TestData.user(Role.ADMIN, true);
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("errada", "hash")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest(user.getEmail(), "errada")))
                .isInstanceOf(BadCredentialsException.class)
                .hasMessage("Credenciais inválidas");
        verify(jwtService, never()).generate(any());
    }

    @Test
    void meReturnsUser() {
        User user = TestData.user(Role.COORDENADOR, true);
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));

        assertThat(authService.me(user.getEmail()).role()).isEqualTo(Role.COORDENADOR);
    }

    @Test
    void meUnknownUser() {
        when(userRepository.findByEmail("nao@existe")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.me("nao@existe"))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
