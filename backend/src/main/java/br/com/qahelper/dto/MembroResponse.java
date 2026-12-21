package br.com.qahelper.dto;

import br.com.qahelper.entity.MembroTime;
import br.com.qahelper.entity.PapelMembro;
import java.time.Instant;

public record MembroResponse(
        Long id,
        String nome,
        String email,
        PapelMembro papel,
        String frenteAtuacao,
        String observacoesMd,
        boolean ativo,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static MembroResponse de(MembroTime m) {
        return new MembroResponse(m.getId(), m.getNome(), m.getEmail(), m.getPapel(), m.getFrenteAtuacao(),
                m.getObservacoesMd(), m.isAtivo(), m.getCriadoEm(), m.getAtualizadoEm());
    }
}
