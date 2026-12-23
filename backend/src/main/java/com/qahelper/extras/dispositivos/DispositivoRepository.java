package com.qahelper.extras.dispositivos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DispositivoRepository extends JpaRepository<Dispositivo, Long> {

    @Query("""
        SELECT d FROM Dispositivo d
        WHERE (:tipo IS NULL OR d.tipo = :tipo)
          AND (:plataforma IS NULL OR d.plataforma = :plataforma)
          AND (:ativo IS NULL OR d.ativo = :ativo)
          AND (
            :busca IS NULL OR :busca = '' OR
            LOWER(d.nome) LIKE LOWER(CONCAT('%', :busca, '%')) OR
            LOWER(COALESCE(d.versaoSo, '')) LIKE LOWER(CONCAT('%', :busca, '%')) OR
            LOWER(COALESCE(d.identificador, '')) LIKE LOWER(CONCAT('%', :busca, '%'))
          )
        ORDER BY d.id DESC
        """)
    List<Dispositivo> search(
        @Param("tipo") TipoDispositivo tipo,
        @Param("plataforma") PlataformaDispositivo plataforma,
        @Param("ativo") Boolean ativo,
        @Param("busca") String busca
    );

    boolean existsByNomeIgnoreCaseAndTipoAndPlataformaAndAtivoTrue(
        String nome, TipoDispositivo tipo, PlataformaDispositivo plataforma
    );

    boolean existsByNomeIgnoreCaseAndTipoAndPlataformaAndAtivoTrueAndIdNot(
        String nome, TipoDispositivo tipo, PlataformaDispositivo plataforma, Long id
    );
}
