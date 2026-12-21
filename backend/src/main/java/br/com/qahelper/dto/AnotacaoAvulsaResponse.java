package br.com.qahelper.dto;

import br.com.qahelper.entity.AnotacaoAvulsa;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AnotacaoAvulsaResponse(
        UUID id,
        String titulo,
        UUID sistemaId,
        String sistemaNome,
        String sistemaSigla,
        List<String> tags,
        String conteudoMd,
        boolean fixada,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static AnotacaoAvulsaResponse de(AnotacaoAvulsa n) {
        var s = n.getSistema();
        return new AnotacaoAvulsaResponse(n.getId(), n.getTitulo(),
                s == null ? null : s.getId(), s == null ? null : s.getNome(), s == null ? null : s.getSigla(),
                List.copyOf(n.getTags()), n.getConteudoMd(), n.isFixada(), n.getCriadoEm(), n.getAtualizadoEm());
    }
}
