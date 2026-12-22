package br.com.qahelper.service;

import br.com.qahelper.repository.AtividadeRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class AtividadeSistemaDependenciaProvider implements SistemaDependenciaProvider {

    private final AtividadeRepository repository;

    public AtividadeSistemaDependenciaProvider(AtividadeRepository repository) {
        this.repository = repository;
    }

    @Override
    public String nome() {
        return "Atividades";
    }

    @Override
    public long contar(UUID sistemaId) {
        return repository.countBySistemaId(sistemaId);
    }
}
