package br.com.qahelper.service;

import br.com.qahelper.repository.AmbienteRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Faz os ambientes aparecerem na contagem de vínculos de um Sistema. */
@Component
public class AmbienteSistemaDependenciaProvider implements SistemaDependenciaProvider {

    private final AmbienteRepository ambienteRepository;

    public AmbienteSistemaDependenciaProvider(AmbienteRepository ambienteRepository) {
        this.ambienteRepository = ambienteRepository;
    }

    @Override
    public String nome() {
        return "Ambientes";
    }

    @Override
    public long contar(UUID sistemaId) {
        return ambienteRepository.countBySistemaId(sistemaId);
    }
}
