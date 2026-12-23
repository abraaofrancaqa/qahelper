package com.qahelper.extras.versoes.dto;

import com.qahelper.extras.versoes.StatusVersao;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record VersaoStatusRequest(
    @NotNull(message = "Status é obrigatório.")
    StatusVersao status,

    LocalDate dataLiberacao,
    Boolean confirmarLiberacao
) {}
