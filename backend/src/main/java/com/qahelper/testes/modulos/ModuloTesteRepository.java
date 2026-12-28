package com.qahelper.testes.modulos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ModuloTesteRepository extends JpaRepository<ModuloTeste, Long> {

    @Query("""
        SELECT m FROM ModuloTeste m
        JOIN FETCH m.sistema
        LEFT JOIN FETCH m.pai
        WHERE (:sistemaId IS NULL OR m.sistema.id = :sistemaId)
          AND (:apenasAtivos = false OR m.ativo = true)
        ORDER BY m.pai.id NULLS FIRST, m.nome ASC
        """)
    List<ModuloTeste> buscarTodos(
        @Param("sistemaId") Long sistemaId,
        @Param("apenasAtivos") boolean apenasAtivos
    );

    boolean existsBySistemaIdAndPaiIsNullAndSiglaAndAtivoTrueAndIdNot(Long sistemaId, String sigla, Long id);
    boolean existsBySistemaIdAndPaiIsNullAndSiglaAndAtivoTrue(Long sistemaId, String sigla);

    boolean existsByPaiIdAndSiglaAndAtivoTrueAndIdNot(Long paiId, String sigla, Long id);
    boolean existsByPaiIdAndSiglaAndAtivoTrue(Long paiId, String sigla);

    boolean existsByPaiId(Long paiId);
}
