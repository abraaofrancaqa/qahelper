package br.com.qahelper.dto;

import br.com.qahelper.entity.PrioridadeAtividade;
import br.com.qahelper.entity.StatusAtividade;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record AtividadeRequest(
        @NotBlank(message = "Informe o título")
        @Size(max = 160, message = "Use no máximo 160 caracteres")
        String titulo,

        @NotNull(message = "Selecione o responsável")
        Long membroId,

        UUID sistemaId,

        UUID versaoId,

        @NotNull(message = "Selecione o status")
        StatusAtividade status,

        @NotNull(message = "Selecione a prioridade")
        PrioridadeAtividade prioridade,

        @Size(max = 20000, message = "Use no máximo 20.000 caracteres")
        String descricaoMd) {
}
