package com.qahelper.atividades.minhasatividades;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AtividadeRepository extends JpaRepository<Atividade, Long> {

    @Query("""
        SELECT a FROM Atividade a
        LEFT JOIN FETCH a.membro
        LEFT JOIN FETCH a.sistema
        WHERE (:status IS NULL OR a.status = :status)
          AND (:prioridade IS NULL OR a.prioridade = :prioridade)
          AND (:membroId IS NULL OR a.membro.id = :membroId)
          AND (:sistemaId IS NULL OR a.sistema.id = :sistemaId)
          AND (:versaoId IS NULL OR a.versao.id = :versaoId)
        ORDER BY
          CASE a.status
            WHEN 'BLOQUEADA' THEN 1
            WHEN 'EM_ANDAMENTO' THEN 2
            WHEN 'A_FAZER' THEN 3
            ELSE 4
          END,
          a.atualizadoEm DESC
        """)
    List<Atividade> search(
        @Param("status") StatusAtividade status,
        @Param("prioridade") PrioridadeAtividade prioridade,
        @Param("membroId") Long membroId,
        @Param("sistemaId") Long sistemaId,
        @Param("versaoId") Long versaoId
    );

    @Query("""
        SELECT a FROM Atividade a
        LEFT JOIN FETCH a.membro
        LEFT JOIN FETCH a.sistema
        WHERE a.status = :status
        ORDER BY a.dataConclusao DESC NULLS LAST, a.atualizadoEm DESC
        """)
    List<Atividade> findFinalizadasParaDaily(@Param("status") StatusAtividade status);
}