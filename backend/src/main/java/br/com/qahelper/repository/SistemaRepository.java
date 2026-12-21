package br.com.qahelper.repository;

import br.com.qahelper.entity.Sistema;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface SistemaRepository extends JpaRepository<Sistema, UUID>, JpaSpecificationExecutor<Sistema> {

    boolean existsByNomeIgnoreCaseAndAtivoTrue(String nome);

    boolean existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(String nome, UUID id);

    boolean existsBySiglaIgnoreCaseAndAtivoTrue(String sigla);

    boolean existsBySiglaIgnoreCaseAndAtivoTrueAndIdNot(String sigla, UUID id);
}
