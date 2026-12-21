package br.com.qahelper.dto;

import java.util.List;
import java.util.UUID;

public record DependenciaResponse(UUID sistemaId, long total, List<Item> itens) {

    public record Item(String nome, long quantidade) {
    }
}
