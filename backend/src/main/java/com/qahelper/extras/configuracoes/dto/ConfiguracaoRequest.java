package com.qahelper.extras.configuracoes.dto;

import com.qahelper.extras.configuracoes.EscopoConfiguracao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ConfiguracaoRequest(
    @NotBlank String chave,
    @NotNull EscopoConfiguracao escopo,
    Long sistemaId,
    @NotBlank String valorJson,
    String observacoesMd,
    String atualizadoPor
) {}
