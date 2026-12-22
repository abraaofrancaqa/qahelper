package br.com.qahelper.dto;

import br.com.qahelper.entity.SeveridadePonto;
import br.com.qahelper.entity.StatusPonto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record PontoAtencaoRequest(
        @NotBlank(message = "Informe o título")
        @Size(max = 160, message = "Use no máximo 160 caracteres")
        String titulo,

        UUID sistemaId,

        UUID versaoId,

        UUID ambienteId,

        Long responsavelId,

        @NotNull(message = "Selecione a severidade")
        SeveridadePonto severidade,

        @NotNull(message = "Selecione o status")
        StatusPonto status,

        UUID origemAtividadeId,

        @NotBlank(message = "Descreva o contexto, o impacto e a ação esperada")
        @Size(max = 20000, message = "Use no máximo 20.000 caracteres")
        String detalhesMd) {
}
