package br.edu.uepb.clinicalstudypb.report;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.UUID;

@RestController
@RequestMapping("/api/studies/{studyId}/reports")
@Tag(name = "Relatórios", description = "Relatório consolidado de recrutamento e acompanhamento (RF22).")
public class StudyRecruitmentReportController {
    private final StudyRecruitmentReportService service;
    public StudyRecruitmentReportController(StudyRecruitmentReportService service) { this.service = service; }

    @GetMapping("/recruitment-follow-up")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR','ADMIN')")
    @Operation(summary = "Gerar relatório de recrutamento e acompanhamento", description =
            "Consolida candidatos, elegibilidade mais recente, consentimentos, inclusões, retiradas e situações das visitas do estudo.")
    public StudyRecruitmentReportResponse get(@PathVariable UUID studyId, Authentication authentication) {
        return service.generate(studyId, authentication);
    }
}
