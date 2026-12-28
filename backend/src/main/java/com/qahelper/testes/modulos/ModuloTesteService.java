package com.qahelper.testes.modulos;

import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.sistemas.SistemaRepository;
import com.qahelper.testes.modulos.dto.ModuloTesteRequest;
import com.qahelper.testes.modulos.dto.ModuloTesteResponse;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
public class ModuloTesteService {

    private final ModuloTesteRepository repository;
    private final SistemaRepository sistemaRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public ModuloTesteService(ModuloTesteRepository repository, SistemaRepository sistemaRepository) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
    }

    @Transactional(readOnly = true)
    public List<ModuloTesteResponse> listarArvore(Long sistemaId, boolean apenasAtivos) {
        List<ModuloTeste> todos = repository.buscarTodos(sistemaId, apenasAtivos);

        Map<Long, List<ModuloTesteResponse>> filhosPorPai = new LinkedHashMap<>();
        List<ModuloTeste> raizes = new ArrayList<>();

        for (ModuloTeste item : todos) {
            if (item.getPai() == null) {
                raizes.add(item);
            } else {
                Long paiId = item.getPai().getId();
                filhosPorPai.computeIfAbsent(paiId, k -> new ArrayList<>())
                    .add(ModuloTesteResponse.from(item, List.of()));
            }
        }

        return raizes.stream()
            .map(raiz -> ModuloTesteResponse.from(raiz, filhosPorPai.getOrDefault(raiz.getId(), List.of())))
            .toList();
    }

    @Transactional
    public ModuloTesteResponse salvar(Long id, ModuloTesteRequest req) {
        Sistema sistema = sistemaRepository.findById(req.sistemaId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));

        ModuloTeste pai = null;
        if (req.paiId() != null) {
            pai = repository.findById(req.paiId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo pai não encontrado."));
            if (!pai.getSistema().getId().equals(sistema.getId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Módulo pai pertence a outro sistema.");
            }
            if (pai.getPai() != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Apenas 2 níveis são permitidos (Módulo -> Submódulo).");
            }
        }

        String siglaNorm = req.sigla().trim().toUpperCase(Locale.ROOT);
        boolean ativo = req.ativo() == null ? true : req.ativo();

        if (ativo) {
            validarUnicidadeSiglaAtiva(sistema.getId(), pai, siglaNorm, id);
        }

        ModuloTeste entity = id != null
            ? repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo de teste não encontrado."))
            : new ModuloTeste();

        entity.setSistema(sistema);
        entity.setPai(pai);
        entity.setNome(req.nome().trim());
        entity.setSigla(siglaNorm);
        entity.setDescricaoMd(req.descricaoMd());
        entity.setAtivo(ativo);

        ModuloTeste salvo = repository.save(entity);
        return ModuloTesteResponse.from(salvo, List.of());
    }

    @Transactional
    public ModuloTesteResponse alternarAtivo(Long id) {
        ModuloTeste entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo de teste não encontrado."));

        boolean proximoEstado = !Boolean.TRUE.equals(entity.getAtivo());
        if (proximoEstado) {
            validarUnicidadeSiglaAtiva(entity.getSistema().getId(), entity.getPai(), entity.getSigla(), entity.getId());
        }
        entity.setAtivo(proximoEstado);
        return ModuloTesteResponse.from(repository.save(entity), List.of());
    }

    @Transactional
    public void excluirOuInativar(Long id) {
        ModuloTeste entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo de teste não encontrado."));

        if (repository.existsByPaiId(id) || entity.getSequenciaCt() > 0) {
            entity.setAtivo(false);
            repository.save(entity);
            return;
        }
        repository.delete(entity);
    }

    /**
     * Incrementa de forma atômica o contador por escopo (sistema_id, modulo_id, submodulo_id)
     * e retorna o código imutável CT-<MOD>-<SBM>-NNN.
     */
    @Transactional
    public String reservarProximoCodigoCt(Long sistemaId, Long moduloId, Long submoduloId) {
        ModuloTeste modulo = repository.findById(moduloId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo raiz não encontrado."));
        ModuloTeste submodulo = repository.findById(submoduloId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Submódulo não encontrado."));

        Number proximo = (Number) entityManager.createNativeQuery("""
            INSERT INTO testes_ct_sequencias (sistema_id, modulo_id, submodulo_id, ultimo_numero, atualizado_em)
            VALUES (?1, ?2, ?3, 1, NOW())
            ON CONFLICT (sistema_id, modulo_id, submodulo_id)
            DO UPDATE SET
                ultimo_numero = testes_ct_sequencias.ultimo_numero + 1,
                atualizado_em = NOW()
            RETURNING ultimo_numero
            """)
            .setParameter(1, sistemaId)
            .setParameter(2, moduloId)
            .setParameter(3, submoduloId)
            .getSingleResult();

        long seq = proximo.longValue();
        submodulo.setSequenciaCt(seq);
        repository.save(submodulo);

        String numeroFormatado = seq < 1000 ? String.format("%03d", seq) : Long.toString(seq);
        return "CT-" + modulo.getSigla() + "-" + submodulo.getSigla() + "-" + numeroFormatado;
    }

    private void validarUnicidadeSiglaAtiva(Long sistemaId, ModuloTeste pai, String sigla, Long ignoreId) {
        boolean duplicada;
        if (pai == null) {
            duplicada = ignoreId != null
                ? repository.existsBySistemaIdAndPaiIsNullAndSiglaAndAtivoTrueAndIdNot(sistemaId, sigla, ignoreId)
                : repository.existsBySistemaIdAndPaiIsNullAndSiglaAndAtivoTrue(sistemaId, sigla);
            if (duplicada) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe um módulo raiz ativo com a sigla " + sigla + " neste sistema."
                );
            }
        } else {
            duplicada = ignoreId != null
                ? repository.existsByPaiIdAndSiglaAndAtivoTrueAndIdNot(pai.getId(), sigla, ignoreId)
                : repository.existsByPaiIdAndSiglaAndAtivoTrue(pai.getId(), sigla);
            if (duplicada) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe um submódulo ativo com a sigla " + sigla + " em " + pai.getNome() + "."
                );
            }
        }
    }
}