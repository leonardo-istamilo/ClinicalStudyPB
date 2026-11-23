package br.edu.uepb.clinicalstudypb.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Map;
import java.util.UUID;

/** Aplica o mesmo escopo a todas as rotas de estudo, inclusive consultas alternativas ao histórico. */
@Configuration
public class StudyAccessConfiguration implements WebMvcConfigurer {
    private final StudyAccessService access;

    public StudyAccessConfiguration(StudyAccessService access) { this.access = access; }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
                if (!(handler instanceof HandlerMethod)) return true;
                Authentication actor = SecurityContextHolder.getContext().getAuthentication();
                // Perfis sem leitura profissional continuam sujeitos ao @PreAuthorize do endpoint.
                if (actor == null || actor.getAuthorities().stream().noneMatch(a ->
                        a.getAuthority().equals("ROLE_PESQUISADOR") || a.getAuthority().equals("ROLE_COORDENADOR"))) return true;
                Object attribute = request.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
                if (!(attribute instanceof Map<?, ?> variables)) return true;
                Object raw = variables.containsKey("studyId") ? variables.get("studyId") : variables.get("id");
                if (!(raw instanceof String id)) return true;
                UUID studyId;
                try { studyId = UUID.fromString(id); }
                catch (IllegalArgumentException invalid) { return true; } // Controller mantém HTTP 400.
                access.requireAccess(studyId, actor);
                // Participar da equipe não autoriza substituir o responsável/editar o estudo.
                if ("PUT".equals(request.getMethod()) && "/api/studies/{id}".equals(
                        request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE))) access.requireManager(studyId, actor);
                return true;
            }
        }).addPathPatterns("/api/studies/**");
    }
}
