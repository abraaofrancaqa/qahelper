package com.qahelper.testes.modulos.dto;

import com.qahelper.testes.modulos.ModuloTeste;
import java.time.Instant;
import java.util.List;

public record ModuloTesteResponse(
    Long id,
    Long sistemaId,
    String sistemaSigla,
    Long paiId,
    String paiSigla,
    String nome,
    String sigla,
    Long sequenciaCt,
    String descricaoMd,
    Boolean ativo,
    Instant atualizadoEm,
    List<ModuloTesteResponse> submodulos
) {
    public static ModuloTesteResponse from(ModuloTeste m, List<ModuloTesteResponse> filhos) {
        return new ModuloTesteResponse(
            m.getId(),
            m.getSistema().getId(),
            m.getSistema().getSigla(),
            m.getPai() != null ? m.getPai().getId() : null,
            m.getPai() != null ? m.getPai().getSigla() : null,
            m.getNome(),
            m.getSigla(),
            m.getSequenciaCt(),
            m.getDescricaoMd(),
            m.getAtivo(),
            m.getAtualizadoEm(),
            filhos != null ? filhos : List.of()
        );
    }
}