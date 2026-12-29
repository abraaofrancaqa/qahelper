package com.qahelper.testes.casos.dto;

public record DuplicarCasoRequest(
    Long sistemaId,
    Long moduloId,
    Long submoduloId,
    String titulo
) {}