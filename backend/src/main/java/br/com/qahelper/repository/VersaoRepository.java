package br.com.qahelper.repository;

import br.com.qahelper.entity.Versao;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface VersaoRepository extends JpaRepository<Versao, UUID>, JpaSpecificationExecutor<Versao> {

    boolean existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrue(UUID sistemaId, String codigoVersao);

    boolean existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrueAndIdNot(UUID sistemaId, String codigoVersao, UUID id);

    long countBySistemaId(UUID sistemaId);
}
