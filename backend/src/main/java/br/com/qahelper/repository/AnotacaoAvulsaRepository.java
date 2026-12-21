package br.com.qahelper.repository;

import br.com.qahelper.entity.AnotacaoAvulsa;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AnotacaoAvulsaRepository
        extends JpaRepository<AnotacaoAvulsa, UUID>, JpaSpecificationExecutor<AnotacaoAvulsa> {
}
