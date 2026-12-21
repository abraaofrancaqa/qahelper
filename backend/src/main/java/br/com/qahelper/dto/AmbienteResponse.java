package br.com.qahelper.dto;

import br.com.qahelper.entity.Ambiente;
import br.com.qahelper.entity.TipoAmbiente;
import java.time.Instant;
import java.util.UUID;

public record AmbienteResponse(
        UUID id,
        UUID sistemaId,
        String sistemaNome,
        String sistemaSigla,
        String nome,
        String codigo,
        TipoAmbiente tipo,
        String baseUrl,
        String descricaoMd,
        boolean ativo,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static AmbienteResponse de(Ambiente a) {
        return new AmbienteResponse(a.getId(), a.getSistema().getId(), a.getSistema().getNome(),
                a.getSistema().getSigla(), a.getNome(), a.getCodigo(), a.getTipo(), a.getBaseUrl(),
                a.getDescricaoMd(), a.isAtivo(), a.getCriadoEm(), a.getAtualizadoEm());
    }
}
