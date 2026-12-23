package com.qahelper.extras.ambientes.dto;

import com.qahelper.extras.ambientes.Ambiente;
import com.qahelper.extras.ambientes.TipoAmbiente;

import java.time.OffsetDateTime;

public record AmbienteResponse(
    Long id,
    Long sistemaId,
    String nome,
    String codigo,
    TipoAmbiente tipo,
    String baseUrl,
    String descricaoMd,
    Boolean ativo,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {
    public static AmbienteResponse from(Ambiente a) {
        return new AmbienteResponse(
            a.getId(),
            a.getSistemaId(),
            a.getNome(),
            a.getCodigo(),
            a.getTipo(),
            a.getBaseUrl(),
            a.getDescricaoMd(),
            a.getAtivo(),
            a.getCreatedAt(),
            a.getUpdatedAt()
        );
    }
}
