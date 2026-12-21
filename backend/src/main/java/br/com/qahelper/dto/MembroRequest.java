package br.com.qahelper.dto;

import br.com.qahelper.entity.PapelMembro;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MembroRequest(
        @NotBlank(message = "Informe o nome")
        @Size(max = 120, message = "Use no máximo 120 caracteres")
        String nome,

        @Email(message = "Informe um e-mail válido")
        @Size(max = 160, message = "Use no máximo 160 caracteres")
        String email,

        @NotNull(message = "Selecione o papel")
        PapelMembro papel,

        @Size(max = 80, message = "Use no máximo 80 caracteres")
        String frenteAtuacao,

        @Size(max = 20000, message = "Use no máximo 20.000 caracteres")
        String observacoesMd) {
}
