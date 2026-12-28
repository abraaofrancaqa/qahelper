package com.qahelper.anotacoes.daily;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RegistroDailyRepository extends JpaRepository<RegistroDaily, Long> {

    Optional<RegistroDaily> findByDataReferencia(LocalDate dataReferencia);

    @Query("""
        SELECT r FROM RegistroDaily r
        LEFT JOIN FETCH r.sistema
        WHERE (:sistemaId IS NULL OR r.sistema.id = :sistemaId)
          AND (:versaoId IS NULL OR r.versao.id = :versaoId)
        ORDER BY r.dataReferencia DESC
        """)
    List<RegistroDaily> search(
        @Param("sistemaId") Long sistemaId,
        @Param("versaoId") Long versaoId
    );
}