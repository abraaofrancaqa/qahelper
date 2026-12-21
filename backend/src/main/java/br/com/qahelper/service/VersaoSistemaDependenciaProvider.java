package br.com.qahelper.service;

import br.com.qahelper.repository.VersaoRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Faz as versões aparecerem na contagem de vínculos de um Sistema. */
@Component
public class VersaoSistemaDependenciaProvider implements SistemaDependenciaProvider {

    private final VersaoRepository versaoRepository;

    public VersaoSistemaDependenciaProvider(VersaoRepository versaoRepository) {
        this.versaoRepository = versaoRepository;
    }

    @Override
    public String nome() {
        return "Versões";
    }

    @Override
    public long contar(UUID sistemaId) {
        return versaoRepository.countBySistemaId(sistemaId);
    }
}
