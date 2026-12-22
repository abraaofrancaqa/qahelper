package br.com.qahelper.repository;

import br.com.qahelper.entity.PontoAtencao;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PontoAtencaoRepository
        extends JpaRepository<PontoAtencao, UUID>, JpaSpecificationExecutor<PontoAtencao> {

    long countByResponsavelId(Long responsavelId);

    long countBySistemaId(UUID sistemaId);

    long countByVersaoId(UUID versaoId);

    long countByAmbienteId(UUID ambienteId);

    long countByOrigemAtividadeId(UUID atividadeId);
}
