package com.qahelper.anotacoes.daily.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public record RegistroDailyRequest(
    @NotNull LocalDate dataReferencia,
    Long sistemaId,
    Long versaoId,
    @NotBlank String conteudoMd,
    List<Long> atividadesIds,
    List<Long> pontosAtencaoIds,
    List<String> bugsReportadosIds
) {}