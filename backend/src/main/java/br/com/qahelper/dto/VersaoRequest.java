package br.com.qahelper.dto;

import br.com.qahelper.entity.StatusVersao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record VersaoRequest(
        @NotNull(message = "Selecione o sistema")
        UUID sistemaId,

        @NotBlank(message = "Informe o código da versão")
        @Pattern(regexp = "^[A-Za-z0-9][A-Za-z0-9._+-]{0,59}$",
                message = "Use letras, números, ponto, hífen, + ou _, sem espaços (ex.: 1.4.0)")
        String codigoVersao,

        @Size(max = 120, message = "Use no máximo 120 caracteres")
        String nome,

        @NotNull(message = "Selecione o status")
        StatusVersao status,

        LocalDate dataPrevistaRelease,

        @Size(max = 20000, message = "Use no máximo 20.000 caracteres")
        String notasMd) {
}
