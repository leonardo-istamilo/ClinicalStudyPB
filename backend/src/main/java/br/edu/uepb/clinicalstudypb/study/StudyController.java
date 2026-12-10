package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.user.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/studies")
@Tag(name = "Estudos", description = "Cadastro e consulta de estudos clínicos")
public class StudyController {

    private final StudyService studyService;

    public StudyController(StudyService studyService) {
        this.studyService = studyService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','PESQUISADOR')")
    @Operation(summary = "Cadastrar estudo (ADMIN, PESQUISADOR)")
    public StudyResponse create(@Valid @RequestBody StudyRequest request) {
        return studyService.create(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Listar estudos (paginado)")
    public PageResponse<StudyResponse> list(
            @PageableDefault(size = 20, sort = {"createdAt", "id"}, direction = Sort.Direction.DESC) Pageable pageable) {
        return studyService.list(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Buscar estudo por id")
    public StudyResponse get(@PathVariable UUID id) {
        return studyService.get(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PESQUISADOR')")
    @Operation(summary = "Atualizar estudo (ADMIN, PESQUISADOR)")
    public StudyResponse update(@PathVariable UUID id, @Valid @RequestBody StudyRequest request) {
        return studyService.update(id, request);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('PESQUISADOR','COORDENADOR')")
    @Operation(summary = "Alterar estado do estudo (PESQUISADOR, COORDENADOR)",
            description = "Ciclo sequencial: PLANEJAMENTO → RECRUTAMENTO → EXECUCAO → ENCERRADO. Outra transição retorna 409.")
    public StudyResponse changeStatus(@PathVariable UUID id, @Valid @RequestBody StudyStatusRequest request) {
        return studyService.changeStatus(id, request.status());
    }
}
