package br.com.qahelper.dto;

import java.util.List;
import java.util.UUID;

public record VersaoDependenciaResponse(UUID versaoId, long total, List<DependenciaResponse.Item> itens) {
}
