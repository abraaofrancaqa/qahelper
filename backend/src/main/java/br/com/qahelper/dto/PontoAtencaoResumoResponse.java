package br.com.qahelper.dto;

import br.com.qahelper.entity.PontoAtencao;
import br.com.qahelper.entity.SeveridadePonto;
import br.com.qahelper.entity.StatusPonto;
import java.util.UUID;

/** Dados mínimos de um ponto de atenção para exibir dentro de uma daily. */
public record PontoAtencaoResumoResponse(UUID id, String titulo, SeveridadePonto severidade, StatusPonto status,
                                         String sistemaSigla) {

    public static PontoAtencaoResumoResponse de(PontoAtencao p) {
        var s = p.getSistema();
        return new PontoAtencaoResumoResponse(p.getId(), p.getTitulo(), p.getSeveridade(), p.getStatus(),
                s == null ? null : s.getSigla());
    }
}
