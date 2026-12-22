package br.com.qahelper.service;

import br.com.qahelper.repository.AtividadeRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class AtividadeVersaoVinculoProvider implements VersaoVinculoProvider {

    private final AtividadeRepository repository;

    public AtividadeVersaoVinculoProvider(AtividadeRepository repository) {
        this.repository = repository;
    }

    @Override
    public String nome() {
        return "Atividades";
    }

    @Override
    public long contar(UUID versaoId) {
        return repository.countByVersaoId(versaoId);
    }
}
