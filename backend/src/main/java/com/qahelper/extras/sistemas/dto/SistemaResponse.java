package com.qahelper.extras.sistemas.dto;

import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.sistemas.TipoAplicacao;
import java.time.OffsetDateTime;

public record SistemaResponse(
    Long id, String nome, String sigla, TipoAplicacao tipoAplicacao,
    String repositorioUrl, String descricaoMd, Boolean ativo,
    OffsetDateTime createdAt, OffsetDateTime updatedAt
) {
    public static SistemaResponse from(Sistema s) {
        return new SistemaResponse(
            s.getId(), s.getNome(), s.getSigla(), s.getTipoAplicacao(),
            s.getRepositorioUrl(), s.getDescricaoMd(), s.getAtivo(),
            s.getCreatedAt(), s.getUpdatedAt()
        );
    }
}
