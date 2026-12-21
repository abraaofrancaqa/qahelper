package br.com.qahelper.repository;

import br.com.qahelper.entity.Ambiente;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AmbienteRepository extends JpaRepository<Ambiente, UUID>, JpaSpecificationExecutor<Ambiente> {

    boolean existsBySistemaIdAndCodigoIgnoreCaseAndAtivoTrue(UUID sistemaId, String codigo);

    boolean existsBySistemaIdAndCodigoIgnoreCaseAndAtivoTrueAndIdNot(UUID sistemaId, String codigo, UUID id);

    long countBySistemaId(UUID sistemaId);
}
