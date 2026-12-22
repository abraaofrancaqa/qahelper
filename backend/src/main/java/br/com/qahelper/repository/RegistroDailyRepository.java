package br.com.qahelper.repository;

import br.com.qahelper.entity.RegistroDaily;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface RegistroDailyRepository
        extends JpaRepository<RegistroDaily, UUID>, JpaSpecificationExecutor<RegistroDaily> {

    long countByAtividadesId(UUID atividadeId);
}
