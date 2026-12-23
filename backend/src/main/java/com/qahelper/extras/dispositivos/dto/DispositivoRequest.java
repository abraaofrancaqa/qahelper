package com.qahelper.extras.dispositivos.dto;

import com.qahelper.extras.dispositivos.PlataformaDispositivo;
import com.qahelper.extras.dispositivos.TipoDispositivo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DispositivoRequest(
    @NotBlank(message = "Nome é obrigatório.")
    @Size(max = 120)
    String nome,

    @NotNull(message = "Tipo é obrigatório.")
    TipoDispositivo tipo,

    @NotNull(message = "Plataforma é obrigatória.")
    PlataformaDispositivo plataforma,

    @Size(max = 80)
    String versaoSo,

    @Size(max = 160)
    String identificador,

    String observacoesMd,
    Boolean ativo
) {}
