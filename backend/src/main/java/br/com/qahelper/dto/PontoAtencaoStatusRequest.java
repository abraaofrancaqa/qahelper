package br.com.qahelper.dto;

import br.com.qahelper.entity.StatusPonto;
import jakarta.validation.constraints.NotNull;

public record PontoAtencaoStatusRequest(@NotNull(message = "Selecione o status") StatusPonto status) {
}
