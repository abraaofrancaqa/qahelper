package com.qahelper.extras.configuracoes.dto;

import com.qahelper.extras.configuracoes.Configuracao;
import com.qahelper.extras.configuracoes.EscopoConfiguracao;
import com.qahelper.extras.sistemas.Sistema;
import java.time.Instant;

public record ConfiguracaoResponse(
    Long id,
    String chave,
    EscopoConfiguracao escopo,
    Long sistemaId,
    String sistemaSigla,
    String valorJson,
    String observacoesMd,
    String atualizadoPor,
    Instant atualizadoEm
) {
    public static ConfiguracaoResponse from(Configuracao c) {
        Sistema sistema = c.getSistema();
        return new ConfiguracaoResponse(
            c.getId(),
            c.getChave(),
            c.getEscopo(),
            sistema != null ? sistema.getId() : null,
            sistema != null ? sistema.getSigla() : null,
            c.getValorJson(),
            c.getObservacoesMd(),
            c.getAtualizadoPor(),
            c.getAtualizadoEm()
        );
    }
}
