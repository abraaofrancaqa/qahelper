package com.qahelper.testes.ciclos.dto;

import com.qahelper.testes.ciclos.OrigemCiclo;
import com.qahelper.testes.ciclos.StatusCiclo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CicloTesteRequest(
    @NotBlank @Size(max = 180) String nome,
    @NotNull Long sistemaId,
    @NotNull Long versaoId,
    @NotNull Long ambienteId,
    Long suiteId,
    OrigemCiclo origem,
    StatusCiclo status,
    String externalRunId,
    String resumoMd,
    Boolean ativo
) {}