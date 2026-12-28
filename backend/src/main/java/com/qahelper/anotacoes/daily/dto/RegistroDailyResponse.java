package com.qahelper.anotacoes.daily.dto;

import com.qahelper.anotacoes.daily.RegistroDaily;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record RegistroDailyResponse(
    Long id,
    LocalDate dataReferencia,
    Long sistemaId,
    String sistemaSigla,
    Long versaoId,
    String conteudoMd,
    List<Long> atividadesIds,
    List<Long> pontosAtencaoIds,
    List<String> bugsReportadosIds,
    Instant atualizadoEm
) {
    public static RegistroDailyResponse from(RegistroDaily r) {
        return new RegistroDailyResponse(
            r.getId(),
            r.getDataReferencia(),
            r.getSistema() != null ? r.getSistema().getId() : null,
            r.getSistema() != null ? r.getSistema().getSigla() : null,
            r.getVersao() != null ? r.getVersao().getId() : null,
            r.getConteudoMd(),
            r.getAtividadesIds() != null ? r.getAtividadesIds() : List.of(),
            r.getPontosAtencaoIds() != null ? r.getPontosAtencaoIds() : List.of(),
            r.getBugsReportadosIds() != null ? r.getBugsReportadosIds() : List.of(),
            r.getAtualizadoEm()
        );
    }
}