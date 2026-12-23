package com.qahelper.extras.versoes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface VersaoRepository extends JpaRepository<Versao, Long> {

    @Query("""
        SELECT v FROM Versao v
        JOIN FETCH v.sistema s
        WHERE (:sistemaId IS NULL OR s.id = :sistemaId)
          AND (:status IS NULL OR v.status = :status)
          AND (:ativo IS NULL OR v.ativo = :ativo)
          AND (
            :busca IS NULL OR :busca = '' OR
            LOWER(v.codigoVersao) LIKE LOWER(CONCAT('%', :busca, '%')) OR
            LOWER(COALESCE(v.nome, '')) LIKE LOWER(CONCAT('%', :busca, '%')) OR
            LOWER(s.sigla) LIKE LOWER(CONCAT('%', :busca, '%')) OR
            LOWER(s.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
          )
        ORDER BY v.id DESC
        """)
    List<Versao> search(
        @Param("sistemaId") Long sistemaId,
        @Param("status") StatusVersao status,
        @Param("ativo") Boolean ativo,
        @Param("busca") String busca
    );

    boolean existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrue(Long sistemaId, String codigoVersao);

    boolean existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrueAndIdNot(Long sistemaId, String codigoVersao, Long id);
}
