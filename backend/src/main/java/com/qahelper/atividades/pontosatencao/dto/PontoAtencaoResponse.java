package com.qahelper.atividades.pontosatencao.dto;

import com.qahelper.atividades.pontosatencao.PontoAtencao;
import com.qahelper.atividades.pontosatencao.SeveridadePontoAtencao;
import com.qahelper.atividades.pontosatencao.StatusPontoAtencao;
import java.time.Instant;

public record PontoAtencaoResponse(
    Long id,
    String titulo,
    Long sistemaId,
    String sistemaSigla,
    Long versaoId,
    Long ambienteId,
    Long responsavelId,
    String responsavelNome,
    SeveridadePontoAtencao severidade,
    StatusPontoAtencao status,
    Long origemAtividadeId,
    String detalhesMd,
    Instant atualizadoEm
) {
    public static PontoAtencaoResponse from(PontoAtencao p) {
        return new PontoAtencaoResponse(
            p.getId(),
            p.getTitulo(),
            p.getSistema() != null ? p.getSistema().getId() : null,
            p.getSistema() != null ? p.getSistema().getSigla() : null,
            p.getVersao() != null ? p.getVersao().getId() : null,
            p.getAmbiente() != null ? p.getAmbiente().getId() : null,
            p.getResponsavel() != null ? p.getResponsavel().getId() : null,
            p.getResponsavel() != null ? p.getResponsavel().getNome() : null,
            p.getSeveridade(),
            p.getStatus(),
            p.getOrigemAtividadeId(),
            p.getDetalhesMd(),
            p.getAtualizadoEm()
        );
    }
}