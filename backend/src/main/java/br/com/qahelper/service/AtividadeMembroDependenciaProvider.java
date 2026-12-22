package br.com.qahelper.service;

import br.com.qahelper.repository.AtividadeRepository;
import org.springframework.stereotype.Component;

@Component
public class AtividadeMembroDependenciaProvider implements MembroDependenciaProvider {

    private final AtividadeRepository repository;

    public AtividadeMembroDependenciaProvider(AtividadeRepository repository) {
        this.repository = repository;
    }

    @Override
    public String nome() {
        return "Atividades";
    }

    @Override
    public long contar(Long membroId) {
        return repository.countByMembroId(membroId);
    }
}
