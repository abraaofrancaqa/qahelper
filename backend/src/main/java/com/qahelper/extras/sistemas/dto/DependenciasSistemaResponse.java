package com.qahelper.extras.sistemas.dto;

public record DependenciasSistemaResponse(
    Long sistemaId, long ambientesVinculados, long versoesVinculadas,
    long modulosVinculados, long casosTesteVinculados, long bugsVinculados, long apisVinculadas
) {}
