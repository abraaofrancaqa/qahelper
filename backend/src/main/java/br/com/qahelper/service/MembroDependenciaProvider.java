package br.com.qahelper.service;

/**
 * Cada módulo que atribui algo a um membro (execuções, bugs, atividades, dailies...) registra um bean
 * desta interface. O total aparece no aviso exibido antes de inativar o membro.
 */
public interface MembroDependenciaProvider {

    /** Nome exibido na tela, ex.: "Atividades". */
    String nome();

    long contar(Long membroId);
}
