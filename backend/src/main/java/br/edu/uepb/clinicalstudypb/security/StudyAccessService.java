package br.edu.uepb.clinicalstudypb.security;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/** Autorização por estudo adicional às permissões por perfil dos controllers. */
@Service
public class StudyAccessService {
    private final JdbcTemplate jdbc;
    private final UserRepository users;

    public StudyAccessService(JdbcTemplate jdbc, UserRepository users) {
        this.jdbc = jdbc;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public void requireAccess(UUID studyId, Authentication actor) {
        UUID responsible = responsible(studyId);
        User user = actor(actor);
        if (user.getRole() == Role.ADMIN || responsible.equals(user.getId())) return;
        if ((user.getRole() == Role.COORDENADOR || user.getRole() == Role.PESQUISADOR)
                && Boolean.TRUE.equals(jdbc.queryForObject(
                "select exists(select 1 from study_team where study_id = ? and user_id = ?)",
                Boolean.class, studyId, user.getId()))) return;
        throw new AccessDeniedException("Usuário sem vínculo com o estudo");
    }

    @Transactional(readOnly = true)
    public void requireManager(UUID studyId, Authentication actor) {
        UUID responsible = responsible(studyId);
        User user = actor(actor);
        if (user.getRole() != Role.ADMIN && !responsible.equals(user.getId()))
            throw new AccessDeniedException("Somente responsável ou administrador gerencia a equipe");
    }

    @Transactional(readOnly = true)
    public List<TeamMember> team(UUID studyId, Authentication actor) {
        requireManager(studyId, actor);
        return jdbc.query("""
                select u.id, u.name, u.email, u.role from users u
                where u.id = (select responsible_id from studies where id = ?)
                   or u.id in (select user_id from study_team where study_id = ?)
                order by u.name, u.id
                """, (row, n) -> new TeamMember(row.getObject("id", UUID.class), row.getString("name"),
                row.getString("email"), Role.valueOf(row.getString("role"))), studyId, studyId);
    }

    @Transactional
    public TeamMember grant(UUID studyId, String email, Authentication actor) {
        requireManager(studyId, actor);
        User target = users.findByEmail(email.trim().toLowerCase(java.util.Locale.ROOT))
                .filter(User::isActive).orElseThrow(() -> new ResourceNotFoundException("Profissional ativo não encontrado"));
        if (target.getRole() != Role.COORDENADOR && target.getRole() != Role.PESQUISADOR)
            throw new BusinessException("A equipe aceita somente pesquisadores e coordenadores ativos");
        if (!responsible(studyId).equals(target.getId())) {
            jdbc.update("insert into study_team(study_id, user_id, granted_by_id) values (?, ?, ?) on conflict (study_id, user_id) do nothing",
                    studyId, target.getId(), actor(actor).getId());
        }
        return new TeamMember(target.getId(), target.getName(), target.getEmail(), target.getRole());
    }

    @Transactional
    public void revoke(UUID studyId, UUID userId, Authentication actor) {
        requireManager(studyId, actor);
        if (responsible(studyId).equals(userId)) throw new BusinessException("O responsável possui acesso pelo próprio estudo");
        jdbc.update("delete from study_team where study_id = ? and user_id = ?", studyId, userId);
    }

    private UUID responsible(UUID studyId) {
        return jdbc.query("select responsible_id from studies where id = ?",
                (row, n) -> row.getObject(1, UUID.class), studyId).stream().findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Estudo não encontrado"));
    }

    private User actor(Authentication authentication) {
        if (authentication == null) throw new AccessDeniedException("Autenticação obrigatória");
        return users.findByEmail(authentication.getName()).filter(User::isActive)
                .orElseThrow(() -> new AccessDeniedException("Usuário inativo ou inexistente"));
    }

    public record TeamMember(UUID userId, String name, String email, Role role) { }
}
