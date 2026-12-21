package br.com.qahelper.dto;

import br.com.qahelper.entity.TipoAmbiente;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record AmbienteRequest(
        @NotNull(message = "Selecione o sistema")
        UUID sistemaId,

        @NotBlank(message = "Informe o nome")
        @Size(max = 120, message = "Use no máximo 120 caracteres")
        String nome,

        @NotBlank(message = "Informe o código")
        @Pattern(regexp = "^[A-Za-z0-9][A-Za-z0-9_-]{1,9}$",
                message = "Use de 2 a 10 letras, números, hífen ou _, sem espaços (ex.: HMG)")
        String codigo,

        @NotNull(message = "Selecione o tipo")
        TipoAmbiente tipo,

        @Size(max = 500, message = "Use no máximo 500 caracteres")
        String baseUrl,

        @Size(max = 20000, message = "Use no máximo 20.000 caracteres")
        String descricaoMd) {
}
