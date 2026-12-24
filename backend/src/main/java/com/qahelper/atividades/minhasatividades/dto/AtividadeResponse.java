package com.qahelper.atividades.minhasatividades.dto;

import com.qahelper.atividades.minhasatividades.Atividade;
import com.qahelper.atividades.minhasatividades.PrioridadeAtividade;
import com.qahelper.atividades.minhasatividades.StatusAtividade;
import java.time.Instant;

public record AtividadeResponse(
    Long id,
    String titulo,
    Long membroId,
    String membroNome,
    Long sistemaId,
    String sistemaSigla,
    Long versaoId,
    StatusAtividade status,
    PrioridadeAtividade prioridade,
    String descricaoMd,
    Instant dataConclusao,
    Instant atualizadoEm
) {
    public static AtividadeResponse from(Atividade a) {
        return new AtividadeResponse(
            a.getId(),
            a.getTitulo(),
            a.getMembro() != null ? a.getMembro().getId() : null,
            a.getMembro() != null ? a.getMembro().getNome() : null,
            a.getSistema() != null ? a.getSistema().getId() : null,
            a.getSistema() != null ? a.getSistema().getSigla() : null,
            a.getVersao() != null ? a.getVersao().getId() : null,
            a.getStatus(),
            a.getPrioridade(),
            a.getDescricaoMd(),
            a.getDataConclusao(),
            a.getAtualizadoEm()
        );
    }
}