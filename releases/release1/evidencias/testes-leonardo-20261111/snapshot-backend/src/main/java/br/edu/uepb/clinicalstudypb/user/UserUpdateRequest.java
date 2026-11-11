package br.edu.uepb.clinicalstudypb.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** O e-mail não pode ser alterado. A senha só é trocada se for informada. */
public record UserUpdateRequest(
        @NotBlank(message = "Nome é obrigatório")
        @Size(max = 150, message = "Nome deve ter no máximo 150 caracteres")
        String name,

        @NotNull(message = "Perfil é obrigatório")
        Role role,

        @NotNull(message = "Situação (active) é obrigatória")
        Boolean active,

        @Size(min = 8, max = 72, message = "Senha deve ter entre 8 e 72 caracteres")
        String password) {
}
