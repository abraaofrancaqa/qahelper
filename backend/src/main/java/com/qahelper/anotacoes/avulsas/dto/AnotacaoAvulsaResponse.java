package com.qahelper.anotacoes.avulsas.dto;

import com.qahelper.anotacoes.avulsas.AnotacaoAvulsa;
import java.time.Instant;
import java.util.List;

public record AnotacaoAvulsaResponse(
    Long id,
    String titulo,
    Long sistemaId,
    String sistemaSigla,
    List<String> tags,
    String conteudoMd,
    boolean fixada,
    Instant atualizadoEm
) {
    public static AnotacaoAvulsaResponse from(AnotacaoAvulsa a) {
        return new AnotacaoAvulsaResponse(
            a.getId(),
            a.getTitulo(),
            a.getSistema() != null ? a.getSistema().getId() : null,
            a.getSistema() != null ? a.getSistema().getSigla() : null,
            a.getTagsJson() != null ? a.getTagsJson() : List.of(),
            a.getConteudoMd(),
            a.isFixada(),
            a.getAtualizadoEm()
        );
    }
}