package com.qahelper.extras.versoes.dto;

import com.qahelper.extras.versoes.StatusVersao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record VersaoRequest(
    @NotNull(message = "Sistema é obrigatório.")
    Long sistemaId,

    @NotBlank(message = "Código da versão é obrigatório.")
    @Size(max = 60)
    String codigoVersao,

    @Size(max = 120)
    String nome,

    @NotNull(message = "Status é obrigatório.")
    StatusVersao status,

    LocalDate dataPrevistaRelease,
    LocalDate dataLiberacao,
    String notasMd,
    Boolean ativo
) {}
