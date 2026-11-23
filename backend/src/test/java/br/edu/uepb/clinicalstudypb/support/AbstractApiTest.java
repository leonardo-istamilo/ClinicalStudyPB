package br.edu.uepb.clinicalstudypb.support;

import br.edu.uepb.clinicalstudypb.auth.AuthService;
import br.edu.uepb.clinicalstudypb.candidate.CandidateService;
import br.edu.uepb.clinicalstudypb.candidate.EligibilityEvaluationService;
import br.edu.uepb.clinicalstudypb.criteria.CriterionService;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.visit.ParticipantHistoryService;
import br.edu.uepb.clinicalstudypb.visit.PlannedVisitService;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitService;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatusService;
import br.edu.uepb.clinicalstudypb.visit.VisitActivityService;
import br.edu.uepb.clinicalstudypb.visit.VisitEvaluationResultService;

import br.edu.uepb.clinicalstudypb.study.StudyService;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import br.edu.uepb.clinicalstudypb.user.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.Mockito.when;

/** Base dos testes de API. Cada subclasse deve ser anotada com {@link ApiSliceTest}. */
public abstract class AbstractApiTest {

    @Autowired protected MockMvc mvc;
    @Autowired protected ObjectMapper objectMapper;
    @Autowired protected JwtService jwtService;

    @MockBean protected UserRepository userRepository;
    @MockBean protected AuthService authService;
    @MockBean protected UserService userService;
    @MockBean protected StudyService studyService;
    @MockBean protected CriterionService criterionService;
    @MockBean protected CandidateService candidateService;
    @MockBean protected EligibilityEvaluationService eligibilityEvaluationService;
    @MockBean protected PlannedVisitService plannedVisitService;
    @MockBean protected VisitActivityService visitActivityService;
    @MockBean protected ScheduledVisitService scheduledVisitService;
    @MockBean protected ScheduledVisitStatusService scheduledVisitStatusService;
    @MockBean protected VisitEvaluationResultService visitEvaluationResultService;
    @MockBean protected ParticipantHistoryService participantHistoryService;
    // Os slices verificam perfis/contratos; o vínculo é exercitado sem mocks nos testes PostgreSQL.
    @MockBean protected br.edu.uepb.clinicalstudypb.security.StudyAccessService studyAccessService;
    /** Cabeçalho Authorization com um JWT real de um usuário ativo do perfil informado. */
    protected String bearer(Role role) {
        User user = TestData.user(role, true);
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        return "Bearer " + jwtService.generate(user).token();
    }

    protected String json(Object body) throws Exception {
        return objectMapper.writeValueAsString(body);
    }
}
