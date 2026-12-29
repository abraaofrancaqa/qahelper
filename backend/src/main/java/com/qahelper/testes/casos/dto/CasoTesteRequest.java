package com.qahelper.testes.casos.dto;

import com.qahelper.testes.casos.PrioridadeTeste;
import com.qahelper.testes.casos.TipoCasoTeste;
import com.qahelper.testes.casos.TipoExecucaoTeste;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CasoTesteRequest(
    @NotNull Long sistemaId,
    @NotNull Long moduloId,
    @NotNull Long submoduloId,
    @NotBlank @Size(max = 200) String titulo,
    @NotNull TipoCasoTeste tipo,
    @NotNull TipoExecucaoTeste tipoExecucao,
    @NotNull PrioridadeTeste prioridade,
    String preCondicoesMd,
    @NotBlank String passosMd,
    @NotBlank String resultadoEsperadoMd,
    Long payloadRefId,
    Boolean ativo
) {}