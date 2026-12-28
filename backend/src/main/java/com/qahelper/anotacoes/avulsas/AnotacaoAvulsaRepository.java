package com.qahelper.anotacoes.avulsas;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AnotacaoAvulsaRepository extends JpaRepository<AnotacaoAvulsa, Long> {

    @Query("""
        SELECT a FROM AnotacaoAvulsa a
        LEFT JOIN FETCH a.sistema
        WHERE (:sistemaId IS NULL OR a.sistema.id = :sistemaId)
          AND (:fixada IS NULL OR a.fixada = :fixada)
        ORDER BY a.fixada DESC, a.atualizadoEm DESC
        """)
    List<AnotacaoAvulsa> search(
        @Param("sistemaId") Long sistemaId,
        @Param("fixada") Boolean fixada
    );
}