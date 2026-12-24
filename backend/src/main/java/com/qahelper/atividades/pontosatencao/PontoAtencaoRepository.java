package com.qahelper.atividades.pontosatencao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface PontoAtencaoRepository extends JpaRepository<PontoAtencao, Long> {

    @Query("""
        SELECT p FROM PontoAtencao p
        LEFT JOIN FETCH p.sistema
        LEFT JOIN FETCH p.responsavel
        WHERE (:status IS NULL OR p.status = :status)
          AND (:sistemaId IS NULL OR p.sistema.id = :sistemaId)
          AND (:versaoId IS NULL OR p.versao.id = :versaoId)
          AND (:severidade IS NULL OR p.severidade = :severidade)
        ORDER BY
          CASE p.severidade
            WHEN 'CRITICA' THEN 1
            WHEN 'ALTA' THEN 2
            ELSE 3
          END,
          p.atualizadoEm DESC
        """)
    List<PontoAtencao> search(
        @Param("status") StatusPontoAtencao status,
        @Param("sistemaId") Long sistemaId,
        @Param("versaoId") Long versaoId,
        @Param("severidade") SeveridadePontoAtencao severidade
    );

    @Query("""
        SELECT p FROM PontoAtencao p
        LEFT JOIN FETCH p.sistema
        LEFT JOIN FETCH p.responsavel
        WHERE p.status IN :statuses
        ORDER BY
          CASE p.severidade
            WHEN 'CRITICA' THEN 1
            WHEN 'ALTA' THEN 2
            ELSE 3
          END,
          p.atualizadoEm DESC
        """)
    List<PontoAtencao> findForDaily(@Param("statuses") Collection<StatusPontoAtencao> statuses);
}