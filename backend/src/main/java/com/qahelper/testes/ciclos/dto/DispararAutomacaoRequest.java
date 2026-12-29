package com.qahelper.testes.ciclos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DispararAutomacaoRequest(
    @NotBlank @Size(max = 180) String nome,
    @NotNull Long sistemaId,
    @NotNull Long versaoId,
    @NotNull Long ambienteId,
    Long suiteId,
    @NotBlank @Size(max = 120) String pipelineKey,
    @Size(max = 120) String externalRunId,
    String webhookUrl,
    String resumoMd
) {}