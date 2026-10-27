package br.edu.uepb.clinicalstudypb.config;

import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Map;

/** Cria um usuário fictício por perfil (somente se o e-mail ainda não existir). Desligar com SEED_ENABLED=false. */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String password;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder,
                      @Value("${app.seed.password}") String password) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        Map<String, Role> demo = Map.of(
                "admin@clinicalstudypb.local", Role.ADMIN,
                "pesquisador@clinicalstudypb.local", Role.PESQUISADOR,
                "coordenador@clinicalstudypb.local", Role.COORDENADOR,
                "participante@clinicalstudypb.local", Role.PARTICIPANTE);

        demo.forEach((email, role) -> {
            if (!userRepository.existsByEmail(email)) {
                User u = new User();
                u.setName("Demo " + role.name());
                u.setEmail(email);
                u.setPasswordHash(passwordEncoder.encode(password));
                u.setRole(role);
                u.setActive(true);
                userRepository.save(u);
                log.info("Usuário de demonstração criado: {} ({})", email, role);
            }
        });
    }
}
