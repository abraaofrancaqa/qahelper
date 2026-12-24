package com.qahelper.atividades.minhasatividades.dto;

import com.qahelper.atividades.minhasatividades.PrioridadeAtividade;
import com.qahelper.atividades.minhasatividades.StatusAtividade;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AtividadeRequest(
    @NotBlank @Size(max = 180) String titulo,
    Long membroId,
    Long sistemaId,
    Long versaoId,
    StatusAtividade status,
    @NotNull PrioridadeAtividade prioridade,
    String descricaoMd
) {}