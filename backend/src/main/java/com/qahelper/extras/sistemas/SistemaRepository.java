package com.qahelper.extras.sistemas;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface SistemaRepository extends JpaRepository<Sistema, Long> {
    @Query("""
        SELECT s FROM Sistema s
        WHERE (:tipo IS NULL OR s.tipoAplicacao = :tipo)
          AND (:ativo IS NULL OR s.ativo = :ativo)
          AND (:busca IS NULL OR :busca = ''
               OR LOWER(s.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
               OR LOWER(s.sigla) LIKE LOWER(CONCAT('%', :busca, '%')))
        ORDER BY s.ativo DESC, s.id ASC
    """)
    List<Sistema> search(@Param("busca") String busca, @Param("tipo") TipoAplicacao tipo, @Param("ativo") Boolean ativo);

    List<Sistema> findByAtivoTrueOrderByIdAsc();
    boolean existsByAtivoTrueAndNomeIgnoreCase(String nome);
    boolean existsByAtivoTrueAndNomeIgnoreCaseAndIdNot(String nome, Long id);
    boolean existsByAtivoTrueAndSiglaIgnoreCase(String sigla);
    boolean existsByAtivoTrueAndSiglaIgnoreCaseAndIdNot(String sigla, Long id);
}
