package br.com.qahelper.service;

import br.com.qahelper.repository.PontoAtencaoRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class PontoAtencaoSistemaDependenciaProvider implements SistemaDependenciaProvider {

    private final PontoAtencaoRepository repository;

    public PontoAtencaoSistemaDependenciaProvider(PontoAtencaoRepository repository) {
        this.repository = repository;
    }

    @Override
    public String nome() {
        return "Pontos de atenção";
    }

    @Override
    public long contar(UUID id) {
        return repository.countBySistemaId(id);
    }
}
