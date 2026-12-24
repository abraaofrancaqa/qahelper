package com.qahelper.extras.configuracoes.dto;

import java.util.List;

public record ExportacaoRequest(
    boolean fullSnapshot,
    List<String> modulos
) {}
