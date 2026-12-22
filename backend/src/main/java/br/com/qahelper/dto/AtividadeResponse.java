package br.com.qahelper.dto;

import br.com.qahelper.entity.Atividade;
import br.com.qahelper.entity.PrioridadeAtividade;
import br.com.qahelper.entity.StatusAtividade;
import java.time.Instant;
import java.util.UUID;

public record AtividadeResponse(
        UUID id,
        String titulo,
        Long membroId,
        String membroNome,
        UUID sistemaId,
        String sistemaSigla,
        UUID versaoId,
        String versaoCodigo,
        StatusAtividade status,
        PrioridadeAtividade prioridade,
        String descricaoMd,
        Instant dataConclusao,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static AtividadeResponse de(Atividade a) {
        var s = a.getSistema();
        var v = a.getVersao();
        return new AtividadeResponse(a.getId(), a.getTitulo(), a.getMembro().getId(), a.getMembro().getNome(),
                s == null ? null : s.getId(), s == null ? null : s.getSigla(),
                v == null ? null : v.getId(), v == null ? null : v.getCodigoVersao(),
                a.getStatus(), a.getPrioridade(), a.getDescricaoMd(), a.getDataConclusao(),
                a.getCriadoEm(), a.getAtualizadoEm());
    }
}
