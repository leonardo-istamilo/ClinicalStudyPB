package br.edu.uepb.clinicalstudypb.support;

import br.edu.uepb.clinicalstudypb.auth.AuthController;
import br.edu.uepb.clinicalstudypb.candidate.CandidateController;
import br.edu.uepb.clinicalstudypb.candidate.EligibilityEvaluationController;
import br.edu.uepb.clinicalstudypb.criteria.CriterionController;
import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.study.StudyController;
import br.edu.uepb.clinicalstudypb.user.UserController;
import br.edu.uepb.clinicalstudypb.visit.ParticipantHistoryController;
import br.edu.uepb.clinicalstudypb.visit.PlannedVisitController;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitController;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatusController;
import br.edu.uepb.clinicalstudypb.visit.VisitActivityController;
import br.edu.uepb.clinicalstudypb.visit.VisitEvaluationResultController;

import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Sobe só a camada web + a segurança REAL (JWT, filtro, @PreAuthorize); serviços e repositório são mocks. */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@WebMvcTest(controllers = {AuthController.class, UserController.class, StudyController.class, CriterionController.class,
        CandidateController.class, EligibilityEvaluationController.class, PlannedVisitController.class,
        VisitActivityController.class, ScheduledVisitController.class, ScheduledVisitStatusController.class,
        VisitEvaluationResultController.class, ParticipantHistoryController.class})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
public @interface ApiSliceTest {
}
