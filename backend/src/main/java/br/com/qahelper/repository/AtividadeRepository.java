package br.com.qahelper.repository;

import br.com.qahelper.entity.Atividade;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AtividadeRepository extends JpaRepository<Atividade, UUID>, JpaSpecificationExecutor<Atividade> {

    long countByMembroId(Long membroId);

    long countBySistemaId(UUID sistemaId);

    long countByVersaoId(UUID versaoId);
}
