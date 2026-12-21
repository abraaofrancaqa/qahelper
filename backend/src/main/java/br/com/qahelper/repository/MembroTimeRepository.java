package br.com.qahelper.repository;

import br.com.qahelper.entity.MembroTime;
import br.com.qahelper.entity.PapelMembro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface MembroTimeRepository extends JpaRepository<MembroTime, Long>, JpaSpecificationExecutor<MembroTime> {

    boolean existsByEmailIgnoreCaseAndAtivoTrue(String email);

    boolean existsByEmailIgnoreCaseAndAtivoTrueAndIdNot(String email, Long id);

    boolean existsByNomeIgnoreCaseAndPapelAndAtivoTrue(String nome, PapelMembro papel);

    boolean existsByNomeIgnoreCaseAndPapelAndAtivoTrueAndIdNot(String nome, PapelMembro papel, Long id);
}
