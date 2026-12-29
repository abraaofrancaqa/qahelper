package com.qahelper.testes.ciclos.dto;

import com.qahelper.testes.ciclos.CicloTeste;
import com.qahelper.testes.ciclos.OrigemCiclo;
import com.qahelper.testes.ciclos.StatusCiclo;
import java.time.Instant;

public record CicloTesteResponse(
    Long id,
    String codigo,
    String nome,
    Long sistemaId,
    String sistemaSigla,
    Long versaoId,
    String versaoCodigo,
    Long ambienteId,
    String ambienteNome,
    Long suiteId,
    OrigemCiclo origem,
    StatusCiclo status,
    String externalRunId,
    String resumoMd,
    String motivoFalha,
    Instant iniciadoEm,
    Instant finalizadoEm,
    Boolean ativo,
    Instant atualizadoEm
) {
    public static CicloTesteResponse from(CicloTeste c) {
        return new CicloTesteResponse(
            c.getId(),
            c.getCodigo(),
            c.getNome(),
            c.getSistema().getId(),
            c.getSistema().getSigla(),
            c.getVersao().getId(),
            c.getVersao() != null ? c.getVersao().getNome() : null,
            c.getAmbiente().getId(),
            c.getAmbiente().getNome(),
            c.getSuiteId(),
            c.getOrigem(),
            c.getStatus(),
            c.getExternalRunId(),
            c.getResumoMd(),
            c.getMotivoFalha(),
            c.getIniciadoEm(),
            c.getFinalizadoEm(),
            c.getAtivo(),
            c.getAtualizadoEm()
        );
    }
}