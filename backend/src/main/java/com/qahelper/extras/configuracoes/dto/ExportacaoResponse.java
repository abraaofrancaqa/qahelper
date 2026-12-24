package com.qahelper.extras.configuracoes.dto;

import java.util.List;
import java.util.Map;

public record ExportacaoResponse(
    String schemaVersion,
    String exportedAt,
    String appVersion,
    String scope,
    List<String> modulosExportados,
    Map<String, Integer> contagens,
    int camposMascarados,
    boolean avisoSeguranca,
    Map<String, Object> data
) {}