package com.qahelper.extras.dispositivos;

import jakarta.validation.constraints.NotNull;

public record DispositivoStatusRequest(
        @NotNull Boolean ativo
) {
}