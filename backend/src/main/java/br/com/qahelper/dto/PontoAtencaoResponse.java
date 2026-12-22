package br.com.qahelper.dto;

import br.com.qahelper.entity.PontoAtencao;
import br.com.qahelper.entity.SeveridadePonto;
import br.com.qahelper.entity.StatusPonto;
import java.time.Instant;
import java.util.UUID;

public record PontoAtencaoResponse(
        UUID id,
        String titulo,
        UUID sistemaId,
        String sistemaSigla,
        UUID versaoId,
        String versaoCodigo,
        UUID ambienteId,
        String ambienteCodigo,
        Long responsavelId,
        String responsavelNome,
        SeveridadePonto severidade,
        StatusPonto status,
        UUID origemAtividadeId,
        String origemAtividadeTitulo,
        String detalhesMd,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static PontoAtencaoResponse de(PontoAtencao p) {
        var s = p.getSistema();
        var v = p.getVersao();
        var a = p.getAmbiente();
        var r = p.getResponsavel();
        var o = p.getOrigemAtividade();
        return new PontoAtencaoResponse(p.getId(), p.getTitulo(),
                s == null ? null : s.getId(), s == null ? null : s.getSigla(),
                v == null ? null : v.getId(), v == null ? null : v.getCodigoVersao(),
                a == null ? null : a.getId(), a == null ? null : a.getCodigo(),
                r == null ? null : r.getId(), r == null ? null : r.getNome(),
                p.getSeveridade(), p.getStatus(),
                o == null ? null : o.getId(), o == null ? null : o.getTitulo(),
                p.getDetalhesMd(), p.getCriadoEm(), p.getAtualizadoEm());
    }
}
