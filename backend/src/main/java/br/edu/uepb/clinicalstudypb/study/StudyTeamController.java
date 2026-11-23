package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.security.StudyAccessService;
import br.edu.uepb.clinicalstudypb.security.StudyAccessService.TeamMember;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/team")
@PreAuthorize("hasAnyRole('ADMIN','PESQUISADOR')")
public class StudyTeamController {
    private final StudyAccessService access;
    public StudyTeamController(StudyAccessService access) { this.access = access; }

    @GetMapping
    public List<TeamMember> team(@PathVariable UUID studyId, Authentication actor) { return access.team(studyId, actor); }

    @PutMapping
    public TeamMember grant(@PathVariable UUID studyId, @Valid @RequestBody TeamRequest request, Authentication actor) {
        return access.grant(studyId, request.email(), actor);
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void revoke(@PathVariable UUID studyId, @PathVariable UUID userId, Authentication actor) { access.revoke(studyId, userId, actor); }

    public record TeamRequest(@NotBlank @Email String email) { }
}
