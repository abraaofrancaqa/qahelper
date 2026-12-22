package br.com.qahelper.dto;

import br.com.qahelper.entity.Atividade;
import br.com.qahelper.entity.PontoAtencao;
import br.com.qahelper.entity.RegistroDaily;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

public record RegistroDailyResponse(
        UUID id,
        LocalDate dataReferencia,
        UUID sistemaId,
        String sistemaNome,
        String sistemaSigla,
        UUID versaoId,
        String versaoCodigo,
        String conteudoMd,
        List<AtividadeResumoResponse> atividades,
        List<PontoAtencaoResumoResponse> pontosAtencao,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static RegistroDailyResponse de(RegistroDaily d) {
        var s = d.getSistema();
        var v = d.getVersao();
        return new RegistroDailyResponse(d.getId(), d.getDataReferencia(),
                s == null ? null : s.getId(), s == null ? null : s.getNome(), s == null ? null : s.getSigla(),
                v == null ? null : v.getId(), v == null ? null : v.getCodigoVersao(),
                d.getConteudoMd(), atividades(d), pontos(d), d.getCriadoEm(), d.getAtualizadoEm());
    }

    /** Mais recentes primeiro (data de conclusão decrescente). */
    private static List<AtividadeResumoResponse> atividades(RegistroDaily d) {
        return d.getAtividades().stream()
                .sorted(Comparator.comparing(Atividade::getDataConclusao, Comparator.nullsLast(Comparator.<Instant>reverseOrder())))
                .map(AtividadeResumoResponse::de)
                .toList();
    }

    /** CRITICA primeiro, depois ALTA e ATENCAO. */
    private static List<PontoAtencaoResumoResponse> pontos(RegistroDaily d) {
        return d.getPontosAtencao().stream()
                .sorted(Comparator.comparing(PontoAtencao::getSeveridade, Comparator.reverseOrder()))
                .map(PontoAtencaoResumoResponse::de)
                .toList();
    }
}
