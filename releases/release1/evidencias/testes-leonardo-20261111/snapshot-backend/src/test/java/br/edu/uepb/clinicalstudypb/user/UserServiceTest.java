package br.edu.uepb.clinicalstudypb.user;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.TestData;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class UserServiceTest {

    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @InjectMocks UserService userService;

    @Test
    @DisplayName("cria usuário normalizando o e-mail, gravando hash da senha e ativando")
    void createOk() {
        when(userRepository.existsByEmail("maria@x.com")).thenReturn(false);
        when(passwordEncoder.encode("Senha@123")).thenReturn("HASH");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        UserResponse res = userService.create(
                new UserCreateRequest("  Maria  ", "  Maria@X.com ", "Senha@123", Role.PESQUISADOR));

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertThat(saved.getValue().getPasswordHash()).isEqualTo("HASH");
        assertThat(saved.getValue().getEmail()).isEqualTo("maria@x.com");
        assertThat(saved.getValue().getName()).isEqualTo("Maria");
        assertThat(saved.getValue().isActive()).isTrue();
        assertThat(res.role()).isEqualTo(Role.PESQUISADOR);
    }

    @Test
    @DisplayName("não cria usuário com e-mail já cadastrado")
    void createDuplicateEmail() {
        when(userRepository.existsByEmail("maria@x.com")).thenReturn(true);

        assertThatThrownBy(() -> userService.create(
                new UserCreateRequest("Maria", "maria@x.com", "Senha@123", Role.ADMIN)))
                .isInstanceOf(ConflictException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void listReturnsPage() {
        User u = TestData.user(Role.ADMIN, true);
        when(userRepository.findAll(any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(u), PageRequest.of(0, 20), 1));

        PageResponse<UserResponse> page = userService.list(PageRequest.of(0, 20));

        assertThat(page.content()).hasSize(1);
        assertThat(page.totalElements()).isEqualTo(1);
        assertThat(page.page()).isZero();
        assertThat(page.size()).isEqualTo(20);
        assertThat(page.totalPages()).isEqualTo(1);
    }

    @Test
    void getFound() {
        User u = TestData.user(Role.COORDENADOR, true);
        when(userRepository.findById(u.getId())).thenReturn(Optional.of(u));

        assertThat(userService.get(u.getId()).email()).isEqualTo(u.getEmail());
    }

    @Test
    void getNotFound() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.get(id)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("atualiza nome, perfil e situação; troca a senha só se informada")
    void updateWithPassword() {
        User u = TestData.user(Role.PESQUISADOR, true);
        when(userRepository.findById(u.getId())).thenReturn(Optional.of(u));
        when(passwordEncoder.encode("NovaSenha1")).thenReturn("NOVOHASH");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        UserResponse res = userService.update(u.getId(),
                new UserUpdateRequest(" Novo Nome ", Role.COORDENADOR, false, "NovaSenha1"));

        assertThat(res.name()).isEqualTo("Novo Nome");
        assertThat(res.role()).isEqualTo(Role.COORDENADOR);
        assertThat(res.active()).isFalse();
        assertThat(u.getPasswordHash()).isEqualTo("NOVOHASH");
    }

    @Test
    void updateWithoutPasswordKeepsHash() {
        User u = TestData.user(Role.PESQUISADOR, true);
        when(userRepository.findById(u.getId())).thenReturn(Optional.of(u));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        userService.update(u.getId(), new UserUpdateRequest("Nome", Role.PESQUISADOR, true, null));
        userService.update(u.getId(), new UserUpdateRequest("Nome", Role.PESQUISADOR, true, "   "));

        assertThat(u.getPasswordHash()).isEqualTo("hash");
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void updateNotFound() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.update(id, new UserUpdateRequest("N", Role.ADMIN, true, null)))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("deactivate faz exclusão lógica (active=false) sem apagar o registro")
    void deactivateIsLogical() {
        User u = TestData.user(Role.PARTICIPANTE, true);
        when(userRepository.findById(u.getId())).thenReturn(Optional.of(u));

        userService.deactivate(u.getId());

        assertThat(u.isActive()).isFalse();
        verify(userRepository).save(u);
        verify(userRepository, never()).delete(any());
        verify(userRepository, never()).deleteById(any());
    }

    @Test
    void deactivateNotFound() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.deactivate(id)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("User.onCreate preenche createdAt só se ainda estiver nulo")
    void onCreateSetsTimestamp() {
        User u = new User();
        u.onCreate();
        assertThat(u.getCreatedAt()).isNotNull();

        java.time.Instant fixed = java.time.Instant.parse("2026-01-01T00:00:00Z");
        u.setCreatedAt(fixed);
        u.onCreate();
        assertThat(u.getCreatedAt()).isEqualTo(fixed);
    }
}
