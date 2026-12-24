package com.qahelper.extras.configuracoes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ConfiguracaoRepository extends JpaRepository<Configuracao, Long> {

    @Query("""
        SELECT c FROM Configuracao c
        LEFT JOIN FETCH c.sistema s
        WHERE (:escopo IS NULL OR c.escopo = :escopo)
          AND (:sistemaId IS NULL OR s.id = :sistemaId)
          AND (
            :busca IS NULL OR :busca = ''
            OR LOWER(c.chave) LIKE LOWER(CONCAT('%', :busca, '%'))
            OR LOWER(COALESCE(c.observacoesMd, '')) LIKE LOWER(CONCAT('%', :busca, '%'))
          )
        ORDER BY c.atualizadoEm DESC, c.id DESC
        """)
    List<Configuracao> search(
        @Param("escopo") EscopoConfiguracao escopo,
        @Param("sistemaId") Long sistemaId,
        @Param("busca") String busca
    );
}
