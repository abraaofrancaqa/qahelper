package com.qahelper.extras.versoes.dto;

import com.qahelper.extras.versoes.StatusVersao;
import com.qahelper.extras.versoes.Versao;
import java.time.Instant;
import java.time.LocalDate;

public record VersaoResponse(
    Long id,
    Long sistemaId,
    String sistemaNome,
    String sistemaSigla,
    String codigoVersao,
    String nome,
    StatusVersao status,
    LocalDate dataPrevistaRelease,
    LocalDate dataLiberacao,
    String notasMd,
    Boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm
) {
    public static VersaoResponse from(Versao v) {
        return new VersaoResponse(
            v.getId(),
            v.getSistema().getId(),
            v.getSistema().getNome(),
            v.getSistema().getSigla(),
            v.getCodigoVersao(),
            v.getNome(),
            v.getStatus(),
            v.getDataPrevistaRelease(),
            v.getDataLiberacao(),
            v.getNotasMd(),
            v.getAtivo(),
            v.getCriadoEm(),
            v.getAtualizadoEm()
        );
    }
}
