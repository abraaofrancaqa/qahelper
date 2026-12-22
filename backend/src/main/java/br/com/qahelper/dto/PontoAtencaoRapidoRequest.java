package br.com.qahelper.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

/** Criação rápida a partir da daily: sempre CRITICA / ABERTO. */
public record PontoAtencaoRapidoRequest(
        @NotBlank(message = "Informe o título")
        @Size(max = 160, message = "Use no máximo 160 caracteres")
        String titulo,

        @NotBlank(message = "Descreva o contexto, o impacto e a ação esperada")
        @Size(max = 20000, message = "Use no máximo 20.000 caracteres")
        String detalhesMd,

        Long responsavelId,

        UUID sistemaId,

        UUID versaoId,

        /** Padrão: true. Cria também a atividade CRITICA / A_FAZER em Minhas Atividades. */
        Boolean gerarAtividade) {
}
