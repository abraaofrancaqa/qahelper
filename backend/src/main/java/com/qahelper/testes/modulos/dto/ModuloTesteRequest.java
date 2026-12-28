package com.qahelper.testes.modulos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ModuloTesteRequest(
    @NotNull Long sistemaId,
    Long paiId,
    @NotBlank @Size(max = 120) String nome,
    @NotBlank @Size(min = 2, max = 16) @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Sigla deve conter apenas letras, números, '_' ou '-'.") String sigla,
    String descricaoMd,
    Boolean ativo
) {}