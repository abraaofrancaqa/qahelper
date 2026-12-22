package br.com.qahelper.service;

import br.com.qahelper.repository.PontoAtencaoRepository;

import org.springframework.stereotype.Component;

@Component
public class PontoAtencaoMembroDependenciaProvider implements MembroDependenciaProvider {

    private final PontoAtencaoRepository repository;

    public PontoAtencaoMembroDependenciaProvider(PontoAtencaoRepository repository) {
        this.repository = repository;
    }

    @Override
    public String nome() {
        return "Pontos de atenção";
    }

    @Override
    public long contar(Long id) {
        return repository.countByResponsavelId(id);
    }
}
