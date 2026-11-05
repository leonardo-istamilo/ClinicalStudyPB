package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Dados de um candidato. Use apenas identificador e nome fictícios. */
public record CandidateRequest(
        @NotBlank(message = "Identificador é obrigatório")
        @Pattern(regexp = "^[A-Za-z0-9._-]{3,30}$",
                message = "Identificador deve ter de 3 a 30 caracteres (letras, números, ponto, hífen ou sublinhado)")
        String code,

        @NotBlank(message = "Nome é obrigatório")
        @Size(max = 150, message = "Nome deve ter no máximo 150 caracteres")
        String name) {
}
