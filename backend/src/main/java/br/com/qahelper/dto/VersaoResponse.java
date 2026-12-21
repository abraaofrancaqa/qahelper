package br.com.qahelper.dto;

import br.com.qahelper.entity.StatusVersao;
import br.com.qahelper.entity.Versao;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record VersaoResponse(
        UUID id,
        UUID sistemaId,
        String sistemaNome,
        String sistemaSigla,
        String codigoVersao,
        String nome,
        StatusVersao status,
        LocalDate dataPrevistaRelease,
        LocalDate dataLiberacao,
        String notasMd,
        boolean ativo,
        List<DependenciaResponse.Item> vinculos,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static VersaoResponse de(Versao v, List<DependenciaResponse.Item> vinculos) {
        return new VersaoResponse(v.getId(), v.getSistema().getId(), v.getSistema().getNome(),
                v.getSistema().getSigla(), v.getCodigoVersao(), v.getNome(), v.getStatus(),
                v.getDataPrevistaRelease(), v.getDataLiberacao(), v.getNotasMd(), v.isAtivo(),
                vinculos, v.getCriadoEm(), v.getAtualizadoEm());
    }
}
