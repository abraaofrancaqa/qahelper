package br.com.qahelper.service;

import java.util.UUID;

/**
 * Cada módulo que referencia Ambiente (execuções, bugs, massa de dados...) registra um bean desta
 * interface. O total aparece no aviso exibido antes de inativar o ambiente.
 */
public interface AmbienteDependenciaProvider {

    /** Nome exibido na tela, ex.: "Execuções". */
    String nome();

    long contar(UUID ambienteId);
}
