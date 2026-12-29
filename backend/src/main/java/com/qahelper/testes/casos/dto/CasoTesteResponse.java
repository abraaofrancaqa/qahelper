package com.qahelper.testes.casos.dto;

import com.qahelper.testes.casos.CasoTeste;
import com.qahelper.testes.casos.PrioridadeTeste;
import com.qahelper.testes.casos.TipoCasoTeste;
import com.qahelper.testes.casos.TipoExecucaoTeste;
import java.time.Instant;

public record CasoTesteResponse(
    Long id,
    String codigo,
    Long sistemaId,
    String sistemaSigla,
    Long moduloId,
    String moduloNome,
    String moduloSigla,
    Long submoduloId,
    String submoduloNome,
    String submoduloSigla,
    String titulo,
    TipoCasoTeste tipo,
    TipoExecucaoTeste tipoExecucao,
    PrioridadeTeste prioridade,
    String preCondicoesMd,
    String passosMd,
    String resultadoEsperadoMd,
    Long payloadRefId,
    Boolean ativo,
    Instant atualizadoEm
) {
    public static CasoTesteResponse from(CasoTeste c) {
        return new CasoTesteResponse(
            c.getId(),
            c.getCodigo(),
            c.getSistema().getId(),
            c.getSistema().getSigla(),
            c.getModulo().getId(),
            c.getModulo().getNome(),
            c.getModulo().getSigla(),
            c.getSubmodulo().getId(),
            c.getSubmodulo().getNome(),
            c.getSubmodulo().getSigla(),
            c.getTitulo(),
            c.getTipo(),
            c.getTipoExecucao(),
            c.getPrioridade(),
            c.getPreCondicoesMd(),
            c.getPassosMd(),
            c.getResultadoEsperadoMd(),
            c.getPayloadRefId(),
            c.getAtivo(),
            c.getAtualizadoEm()
        );
    }
}