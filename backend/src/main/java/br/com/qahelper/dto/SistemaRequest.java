package br.com.qahelper.dto;

import br.com.qahelper.entity.TipoAplicacao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SistemaRequest(
        @NotBlank(message = "Informe o nome")
        @Size(max = 120, message = "Use no máximo 120 caracteres")
        String nome,

        @NotBlank(message = "Informe a sigla")
        @Pattern(regexp = "^[A-Za-z0-9]{2,10}$", message = "Use de 2 a 10 letras ou números, sem espaços")
        String sigla,

        @NotNull(message = "Selecione o tipo de aplicação")
        TipoAplicacao tipoAplicacao,

        @Size(max = 500, message = "Use no máximo 500 caracteres")
        String repositorioUrl,

        @Size(max = 20000, message = "Use no máximo 20.000 caracteres")
        String descricaoMd) {
}
