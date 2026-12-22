package br.com.qahelper.dto;

import br.com.qahelper.entity.RegistroDaily;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** Versão enxuta (sem o texto) usada para montar a árvore de histórico. */
public record RegistroDailyResumoResponse(
        UUID id,
        LocalDate dataReferencia,
        UUID sistemaId,
        String sistemaSigla,
        UUID versaoId,
        String versaoCodigo,
        Instant atualizadoEm) {

    public static RegistroDailyResumoResponse de(RegistroDaily d) {
        var s = d.getSistema();
        var v = d.getVersao();
        return new RegistroDailyResumoResponse(d.getId(), d.getDataReferencia(),
                s == null ? null : s.getId(), s == null ? null : s.getSigla(),
                v == null ? null : v.getId(), v == null ? null : v.getCodigoVersao(),
                d.getAtualizadoEm());
    }
}
