package br.com.qahelper.service;

import br.com.qahelper.repository.PontoAtencaoRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class PontoAtencaoVersaoVinculoProvider implements VersaoVinculoProvider {

    private final PontoAtencaoRepository repository;

    public PontoAtencaoVersaoVinculoProvider(PontoAtencaoRepository repository) {
        this.repository = repository;
    }

    @Override
    public String nome() {
        return "Pontos de atenção";
    }

    @Override
    public long contar(UUID id) {
        return repository.countByVersaoId(id);
    }
}
