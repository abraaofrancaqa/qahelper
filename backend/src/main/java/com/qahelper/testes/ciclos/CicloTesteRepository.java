package com.qahelper.testes.ciclos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CicloTesteRepository extends JpaRepository<CicloTeste, Long> {

    Optional<CicloTeste> findByExternalRunId(String externalRunId);

    @Query("""
        SELECT c FROM CicloTeste c
        JOIN FETCH c.sistema
        JOIN FETCH c.versao
        JOIN FETCH c.ambiente
        WHERE (:sistemaId IS NULL OR c.sistema.id = :sistemaId)
          AND (:versaoId IS NULL OR c.versao.id = :versaoId)
          AND (:ambienteId IS NULL OR c.ambiente.id = :ambienteId)
          AND (:status IS NULL OR c.status = :status)
          AND (:origem IS NULL OR c.origem = :origem)
        ORDER BY c.id DESC
        """)
    List<CicloTeste> buscar(
        @Param("sistemaId") Long sistemaId,
        @Param("versaoId") Long versaoId,
        @Param("ambienteId") Long ambienteId,
        @Param("status") StatusCiclo status,
        @Param("origem") OrigemCiclo origem
    );
}