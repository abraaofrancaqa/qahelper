package com.qahelper.extras.ambientes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AmbienteRepository extends JpaRepository<Ambiente, Long> {

    @Query("""
        SELECT a FROM Ambiente a
        WHERE (:sistemaId IS NULL OR a.sistemaId = :sistemaId)
          AND (:tipo IS NULL OR a.tipo = :tipo)
          AND (:ativo IS NULL OR a.ativo = :ativo)
          AND (:busca IS NULL OR :busca = ''
               OR LOWER(a.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
               OR LOWER(a.codigo) LIKE LOWER(CONCAT('%', :busca, '%'))
               OR (a.baseUrl IS NOT NULL AND LOWER(a.baseUrl) LIKE LOWER(CONCAT('%', :busca, '%'))))
        ORDER BY a.ativo DESC, a.sistemaId ASC, a.codigo ASC
    """)
    List<Ambiente> search(
        @Param("sistemaId") Long sistemaId,
        @Param("tipo") TipoAmbiente tipo,
        @Param("ativo") Boolean ativo,
        @Param("busca") String busca
    );

    List<Ambiente> findByAtivoTrueOrderBySistemaIdAscCodigoAsc();

    List<Ambiente> findBySistemaIdAndAtivoTrueOrderByCodigoAsc(Long sistemaId);

    boolean existsByAtivoTrueAndSistemaIdAndCodigoIgnoreCase(Long sistemaId, String codigo);

    boolean existsByAtivoTrueAndSistemaIdAndCodigoIgnoreCaseAndIdNot(Long sistemaId, String codigo, Long id);
}
