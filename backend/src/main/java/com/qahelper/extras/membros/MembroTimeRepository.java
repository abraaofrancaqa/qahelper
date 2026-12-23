package com.qahelper.extras.membros;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MembroTimeRepository extends JpaRepository<MembroTime, Long> {

    @Query("""
        SELECT m FROM MembroTime m
        WHERE (:ativo IS NULL OR m.ativo = :ativo)
          AND (:papel IS NULL OR m.papel = :papel)
          AND (:busca IS NULL OR :busca = '' OR LOWER(m.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
               OR (m.email IS NOT NULL AND LOWER(m.email) LIKE LOWER(CONCAT('%', :busca, '%')))
               OR (m.frenteAtuacao IS NOT NULL AND LOWER(m.frenteAtuacao) LIKE LOWER(CONCAT('%', :busca, '%'))))
        ORDER BY m.ativo DESC, m.id ASC
    """)
    List<MembroTime> search(
        @Param("busca") String busca,
        @Param("papel") PapelMembro papel,
        @Param("ativo") Boolean ativo
    );

    List<MembroTime> findByAtivoTrueOrderByIdAsc();

    boolean existsByAtivoTrueAndEmailIgnoreCaseAndIdNot(String email, Long id);

    boolean existsByAtivoTrueAndEmailIgnoreCase(String email);

    boolean existsByAtivoTrueAndNomeIgnoreCaseAndPapelAndIdNot(String nome, PapelMembro papel, Long id);

    boolean existsByAtivoTrueAndNomeIgnoreCaseAndPapel(String nome, PapelMembro papel);
}
