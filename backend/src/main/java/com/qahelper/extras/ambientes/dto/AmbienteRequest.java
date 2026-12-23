package com.qahelper.extras.ambientes.dto;

import com.qahelper.extras.ambientes.TipoAmbiente;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AmbienteRequest(
    @NotNull(message = "Sistema é obrigatório.")
    Long sistemaId,

    @NotBlank(message = "Nome é obrigatório.")
    @Size(max = 120, message = "Nome deve ter no máximo 120 caracteres.")
    String nome,

    @NotBlank(message = "Código é obrigatório.")
    @Size(max = 20, message = "Código deve ter no máximo 20 caracteres.")
    String codigo,

    @NotNull(message = "Tipo é obrigatório.")
    TipoAmbiente tipo,

    @Size(max = 500, message = "URL base deve ter no máximo 500 caracteres.")
    String baseUrl,

    String descricaoMd,

    Boolean ativo
) {}
