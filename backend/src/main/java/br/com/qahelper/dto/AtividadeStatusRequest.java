package br.com.qahelper.dto;

import br.com.qahelper.entity.StatusAtividade;
import jakarta.validation.constraints.NotNull;

public record AtividadeStatusRequest(@NotNull(message = "Selecione o status") StatusAtividade status) {
}
