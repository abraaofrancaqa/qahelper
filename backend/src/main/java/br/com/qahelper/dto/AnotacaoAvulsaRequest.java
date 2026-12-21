package br.com.qahelper.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record AnotacaoAvulsaRequest(
        @NotBlank(message = "Informe o título")
        @Size(max = 160, message = "Use no máximo 160 caracteres")
        String titulo,

        UUID sistemaId,

        @Size(max = 50, message = "Use no máximo 20 tags")
        List<String> tags,

        @NotBlank(message = "Escreva o conteúdo da nota")
        @Size(max = 50000, message = "Use no máximo 50.000 caracteres")
        String conteudoMd,

        Boolean fixada) {
}
