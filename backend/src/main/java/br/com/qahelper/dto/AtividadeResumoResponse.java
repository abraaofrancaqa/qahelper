package br.com.qahelper.dto;

import br.com.qahelper.entity.Atividade;
import java.time.Instant;
import java.util.UUID;

/** Dados mínimos de uma atividade para exibir dentro de uma daily. */
public record AtividadeResumoResponse(UUID id, String titulo, String sistemaSigla, Instant dataConclusao) {

    public static AtividadeResumoResponse de(Atividade a) {
        var s = a.getSistema();
        return new AtividadeResumoResponse(a.getId(), a.getTitulo(), s == null ? null : s.getSigla(),
                a.getDataConclusao());
    }
}
