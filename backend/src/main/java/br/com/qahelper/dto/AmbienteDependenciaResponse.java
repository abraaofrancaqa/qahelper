package br.com.qahelper.dto;

import java.util.List;
import java.util.UUID;

public record AmbienteDependenciaResponse(UUID ambienteId, long total, List<DependenciaResponse.Item> itens) {
}
