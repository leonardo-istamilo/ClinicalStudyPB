package br.edu.uepb.clinicalstudypb.participant;

import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipantRepository;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisit;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitRepository;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/**
 * Consultas do próprio participante (RF17/RF18). O usuário é sempre o do token JWT: nenhum método
 * recebe identificador de usuário ou de participante, o que impede ler dados de outra pessoa.
 */
@Service
public class ParticipantPortalService {

    private final UserRepository userRepository;
    private final IncludedParticipantRepository participantRepository;
    private final ScheduledVisitRepository visitRepository;
    private final Clock clock;

    public ParticipantPortalService(UserRepository userRepository,
            IncludedParticipantRepository participantRepository, ScheduledVisitRepository visitRepository,
            Clock clock) {
        this.userRepository = userRepository;
        this.participantRepository = participantRepository;
        this.visitRepository = visitRepository;
        this.clock = clock;
    }

    /** Estudos em que o usuário autenticado está incluído, do mais recente para o mais antigo; vazio se não houver. */
    @Transactional(readOnly = true)
    public List<MyStudyResponse> myStudies(String email) {
        User user = currentUser(email);
        return participantRepository.findByUserIdOrderByIncludedAtDescIdDesc(user.getId()).stream()
                .map(MyStudyResponse::from)
                .toList();
    }

    /**
     * Próximas visitas e histórico do usuário autenticado. Com {@code studyId}, restringe a um estudo
     * (um estudo sem vínculo do usuário simplesmente não retorna visitas).
     */
    @Transactional(readOnly = true)
    public MyVisitsResponse myVisits(String email, UUID studyId) {
        User user = currentUser(email);
        Instant now = Instant.now(clock);
        List<ScheduledVisit> visits = visitRepository.findAllByParticipantUserId(user.getId());

        List<MyVisitResponse> upcoming = new ArrayList<>();
        List<ScheduledVisit> past = new ArrayList<>();
        for (ScheduledVisit visit : visits) {
            if (studyId != null && !studyId.equals(visit.getStudy().getId())) {
                continue;
            }
            if (visit.getStatus() == ScheduledVisitStatus.AGENDADA && !visit.getScheduledAt().isBefore(now)) {
                upcoming.add(MyVisitResponse.from(visit));
            } else {
                past.add(visit);
            }
        }
        upcoming.sort(Comparator.comparing(MyVisitResponse::scheduledAt)
                .thenComparing(MyVisitResponse::scheduledVisitId));
        List<MyVisitResponse> history = past.stream()
                .sorted(Comparator.comparing(ScheduledVisit::getScheduledAt)
                        .thenComparing(ScheduledVisit::getId).reversed())
                .map(MyVisitResponse::from)
                .toList();
        return new MyVisitsResponse(List.copyOf(upcoming), history);
    }

    private User currentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));
    }
}
