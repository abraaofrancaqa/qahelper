package br.com.qahelper.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record RegistroDailyRequest(
        @NotNull(message = "Informe a data da daily")
        LocalDate dataReferencia,

        UUID sistemaId,

        UUID versaoId,

        @NotBlank(message = "Escreva o conteúdo da daily")
        @Size(max = 50000, message = "Use no máximo 50.000 caracteres")
        String conteudoMd,

        @Size(max = 200, message = "Use no máximo 200 atividades")
        List<UUID> atividadesIds,

        @Size(max = 200, message = "Use no máximo 200 pontos de atenção")
        List<UUID> pontosAtencaoIds) {
}
