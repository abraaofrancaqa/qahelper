package com.qahelper.anotacoes.avulsas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record AnotacaoAvulsaRequest(
    @NotBlank @Size(max = 180) String titulo,
    Long sistemaId,
    List<String> tags,
    @NotBlank String conteudoMd,
    Boolean fixada
) {}