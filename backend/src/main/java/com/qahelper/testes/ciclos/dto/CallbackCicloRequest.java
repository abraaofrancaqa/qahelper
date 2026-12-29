package com.qahelper.testes.ciclos.dto;

import com.qahelper.testes.ciclos.StatusCiclo;
import jakarta.validation.constraints.NotNull;

public record CallbackCicloRequest(
    Long cicloId,
    String externalRunId,
    @NotNull StatusCiclo status,
    String resumoMd,
    String motivoFalha
) {}