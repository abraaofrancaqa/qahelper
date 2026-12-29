package com.qahelper.testes.casos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CasoTesteRepository extends JpaRepository<CasoTeste, Long> {

    @Query("""
        SELECT c FROM CasoTeste c
        JOIN FETCH c.sistema
        JOIN FETCH c.modulo
        JOIN FETCH c.submodulo
        WHERE (:sistemaId IS NULL OR c.sistema.id = :sistemaId)
          AND (:moduloId IS NULL OR c.modulo.id = :moduloId)
          AND (:submoduloId IS NULL OR c.submodulo.id = :submoduloId)
          AND (:tipo IS NULL OR c.tipo = :tipo)
          AND (:prioridade IS NULL OR c.prioridade = :prioridade)
          AND (:ativo IS NULL OR c.ativo = :ativo)
        ORDER BY
          c.sistema.sigla ASC,
          c.modulo.nome ASC,
          c.submodulo.nome ASC,
          c.codigo ASC
        """)
    List<CasoTeste> buscar(
        @Param("sistemaId") Long sistemaId,
        @Param("moduloId") Long moduloId,
        @Param("submoduloId") Long submoduloId,
        @Param("tipo") TipoCasoTeste tipo,
        @Param("prioridade") PrioridadeTeste prioridade,
        @Param("ativo") Boolean ativo
    );
}