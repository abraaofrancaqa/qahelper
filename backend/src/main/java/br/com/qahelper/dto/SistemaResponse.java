package br.com.qahelper.dto;

import br.com.qahelper.entity.Sistema;
import br.com.qahelper.entity.TipoAplicacao;
import java.time.Instant;
import java.util.UUID;

public record SistemaResponse(
        UUID id,
        String nome,
        String sigla,
        TipoAplicacao tipoAplicacao,
        String repositorioUrl,
        String descricaoMd,
        boolean ativo,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static SistemaResponse de(Sistema s) {
        return new SistemaResponse(s.getId(), s.getNome(), s.getSigla(), s.getTipoAplicacao(),
                s.getRepositorioUrl(), s.getDescricaoMd(), s.isAtivo(), s.getCriadoEm(), s.getAtualizadoEm());
    }
}
