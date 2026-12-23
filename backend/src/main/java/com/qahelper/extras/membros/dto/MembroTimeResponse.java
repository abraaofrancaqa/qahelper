package com.qahelper.extras.membros.dto;

import com.qahelper.extras.membros.MembroTime;
import com.qahelper.extras.membros.PapelMembro;

import java.time.OffsetDateTime;

public record MembroTimeResponse(
    Long id,
    String nome,
    String email,
    PapelMembro papel,
    String frenteAtuacao,
    String observacoesMd,
    Boolean ativo,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {
    public static MembroTimeResponse from(MembroTime m) {
        return new MembroTimeResponse(
            m.getId(),
            m.getNome(),
            m.getEmail(),
            m.getPapel(),
            m.getFrenteAtuacao(),
            m.getObservacoesMd(),
            m.getAtivo(),
            m.getCreatedAt(),
            m.getUpdatedAt()
        );
    }
}
