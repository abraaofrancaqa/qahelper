package br.com.qahelper.service;

import java.util.UUID;

/**
 * Cada módulo que referencia Sistema (ambientes, versões, casos de teste, bugs...) registra um
 * bean desta interface. O total aparece na confirmação de inativação do sistema.
 */
public interface SistemaDependenciaProvider {

    /** Nome exibido na tela, ex.: "Ambientes". */
    String nome();

    long contar(UUID sistemaId);
}
