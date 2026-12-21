package br.com.qahelper.service;

import java.util.UUID;

/**
 * Cada módulo que referencia Versão (execuções, bugs, relatórios, termos...) registra um bean desta
 * interface. Os totais aparecem nos contadores da listagem e na confirmação de arquivamento.
 */
public interface VersaoVinculoProvider {

    /** Nome exibido na tela, ex.: "Execuções". */
    String nome();

    long contar(UUID versaoId);
}
