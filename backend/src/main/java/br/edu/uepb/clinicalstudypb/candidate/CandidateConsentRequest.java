package br.edu.uepb.clinicalstudypb.candidate;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Decisão simulada de consentimento. Não inclua dados clínicos ou pessoais reais.")
public record CandidateConsentRequest(
        @NotNull
        @Schema(description = "Decisão fictícia do candidato", example = "ACEITO",
                allowableValues = {"ACEITO", "RECUSADO"})
        ConsentDecision decision,
        @Size(max = 500)
        @Schema(description = "Observação fictícia opcional, sem informações clínicas reais", maxLength = 500)
        String note) {
}
