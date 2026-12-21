package br.com.qahelper.dto;

import java.util.List;

public record MembroDependenciaResponse(Long membroId, long total, List<DependenciaResponse.Item> itens) {
}
