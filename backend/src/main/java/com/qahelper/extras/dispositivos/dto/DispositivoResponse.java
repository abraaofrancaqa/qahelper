package com.qahelper.extras.dispositivos.dto;

import com.qahelper.extras.dispositivos.Dispositivo;
import com.qahelper.extras.dispositivos.PlataformaDispositivo;
import com.qahelper.extras.dispositivos.TipoDispositivo;
import java.time.Instant;

public record DispositivoResponse(
    Long id,
    String nome,
    TipoDispositivo tipo,
    PlataformaDispositivo plataforma,
    String versaoSo,
    String identificador,
    String observacoesMd,
    Boolean ativo,
    Instant criadoEm,
    Instant atualizadoEm
) {
    public static DispositivoResponse from(Dispositivo d) {
        return new DispositivoResponse(
            d.getId(),
            d.getNome(),
            d.getTipo(),
            d.getPlataforma(),
            d.getVersaoSo(),
            d.getIdentificador(),
            d.getObservacoesMd(),
            d.getAtivo(),
            d.getCriadoEm(),
            d.getAtualizadoEm()
        );
    }
}
