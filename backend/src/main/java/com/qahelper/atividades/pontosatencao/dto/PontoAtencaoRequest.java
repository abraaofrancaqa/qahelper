package com.qahelper.atividades.pontosatencao.dto;

import com.qahelper.atividades.pontosatencao.SeveridadePontoAtencao;
import com.qahelper.atividades.pontosatencao.StatusPontoAtencao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PontoAtencaoRequest(
    @NotBlank @Size(max = 180) String titulo,
    Long sistemaId,
    Long versaoId,
    Long ambienteId,
    Long responsavelId,
    @NotNull SeveridadePontoAtencao severidade,
    StatusPontoAtencao status,
    Long origemAtividadeId,
    @NotBlank String detalhesMd
) {}