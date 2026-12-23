package com.qahelper.extras.membros.dto;

import com.qahelper.extras.membros.PapelMembro;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MembroTimeRequest(
    @NotBlank(message = "Nome é obrigatório.")
    @Size(max = 150, message = "Nome deve ter no máximo 150 caracteres.")
    String nome,

    @Email(message = "E-mail corporativo inválido.")
    @Size(max = 180, message = "E-mail deve ter no máximo 180 caracteres.")
    String email,

    @NotNull(message = "Papel é obrigatório.")
    PapelMembro papel,

    @Size(max = 120, message = "Frente de atuação deve ter no máximo 120 caracteres.")
    String frenteAtuacao,

    String observacoesMd,

    Boolean ativo
) {}
