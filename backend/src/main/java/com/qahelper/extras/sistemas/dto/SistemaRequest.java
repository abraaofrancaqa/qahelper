package com.qahelper.extras.sistemas.dto;

import com.qahelper.extras.sistemas.TipoAplicacao;
import jakarta.validation.constraints.*;

public record SistemaRequest(
    @NotBlank @Size(max = 150) String nome,
    @NotBlank @Size(max = 20) String sigla,
    @NotNull TipoAplicacao tipoAplicacao,
    @Size(max = 500) String repositorioUrl,
    String descricaoMd,
    Boolean ativo
) {}
