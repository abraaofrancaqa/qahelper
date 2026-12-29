package com.qahelper.testes.casos;

import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.sistemas.SistemaRepository;
import com.qahelper.testes.casos.dto.CasoTesteRequest;
import com.qahelper.testes.casos.dto.CasoTesteResponse;
import com.qahelper.testes.casos.dto.DuplicarCasoRequest;
import com.qahelper.testes.modulos.ModuloTeste;
import com.qahelper.testes.modulos.ModuloTesteRepository;
import com.qahelper.testes.modulos.ModuloTesteService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class CasoTesteService {

    private final CasoTesteRepository repository;
    private final SistemaRepository sistemaRepository;
    private final ModuloTesteRepository moduloRepository;
    private final ModuloTesteService moduloTesteService;

    public CasoTesteService(
        CasoTesteRepository repository,
        SistemaRepository sistemaRepository,
        ModuloTesteRepository moduloRepository,
        ModuloTesteService moduloTesteService
    ) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.moduloRepository = moduloRepository;
        this.moduloTesteService = moduloTesteService;
    }

    @Transactional(readOnly = true)
    public List<CasoTesteResponse> listar(
        Long sistemaId,
        Long moduloId,
        Long submoduloId,
        TipoCasoTeste tipo,
        PrioridadeTeste prioridade,
        Boolean ativo,
        String q
    ) {
        String qNorm = q != null && !q.isBlank() ? q.trim().toLowerCase(Locale.ROOT) : null;
        return repository.buscar(sistemaId, moduloId, submoduloId, tipo, prioridade, ativo).stream()
            .filter(c -> {
                if (qNorm == null) return true;
                return c.getCodigo().toLowerCase(Locale.ROOT).contains(qNorm)
                    || c.getTitulo().toLowerCase(Locale.ROOT).contains(qNorm)
                    || c.getModulo().getNome().toLowerCase(Locale.ROOT).contains(qNorm)
                    || c.getSubmodulo().getNome().toLowerCase(Locale.ROOT).contains(qNorm);
            })
            .map(CasoTesteResponse::from)
            .toList();
    }

    @Transactional
    public CasoTesteResponse criar(CasoTesteRequest req) {
        EscopoValidado escopo = validarEscopo(req.sistemaId(), req.moduloId(), req.submoduloId());
        String codigo = moduloTesteService.reservarProximoCodigoCt(
            escopo.sistema().getId(),
            escopo.modulo().getId(),
            escopo.submodulo().getId()
        );

        CasoTeste entity = new CasoTeste();
        entity.setCodigo(codigo);
        entity.setSistema(escopo.sistema());
        entity.setModulo(escopo.modulo());
        entity.setSubmodulo(escopo.submodulo());
        aplicarCamposEditaveis(entity, req);

        return CasoTesteResponse.from(repository.save(entity));
    }

    @Transactional
    public CasoTesteResponse atualizar(Long id, CasoTesteRequest req) {
        CasoTeste entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Caso de teste não encontrado."));
        // codigo, sistema, modulo e submodulo são imutáveis após criação
        aplicarCamposEditaveis(entity, req);
        return CasoTesteResponse.from(repository.save(entity));
    }

    @Transactional
    public CasoTesteResponse duplicar(Long id, DuplicarCasoRequest req) {
        CasoTeste origem = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Caso de teste não encontrado."));

        Long sistId = (req != null && req.sistemaId() != null) ? req.sistemaId() : origem.getSistema().getId();
        Long modId = (req != null && req.moduloId() != null) ? req.moduloId() : origem.getModulo().getId();
        Long subId = (req != null && req.submoduloId() != null) ? req.submoduloId() : origem.getSubmodulo().getId();

        EscopoValidado escopo = validarEscopo(sistId, modId, subId);
        String novoCodigo = moduloTesteService.reservarProximoCodigoCt(
            escopo.sistema().getId(),
            escopo.modulo().getId(),
            escopo.submodulo().getId()
        );

        String tituloFinal = (req != null && req.titulo() != null && !req.titulo().isBlank())
            ? req.titulo().trim()
            : origem.getTitulo() + " (cópia)";

        CasoTeste copia = new CasoTeste();
        copia.setCodigo(novoCodigo);
        copia.setSistema(escopo.sistema());
        copia.setModulo(escopo.modulo());
        copia.setSubmodulo(escopo.submodulo());
        copia.setTitulo(tituloFinal);
        copia.setTipo(origem.getTipo());
        copia.setTipoExecucao(origem.getTipoExecucao());
        copia.setPrioridade(origem.getPrioridade());
        copia.setPreCondicoesMd(origem.getPreCondicoesMd());
        copia.setPassosMd(origem.getPassosMd());
        copia.setResultadoEsperadoMd(origem.getResultadoEsperadoMd());
        copia.setPayloadRefId(origem.getPayloadRefId());
        copia.setAtivo(true);

        return CasoTesteResponse.from(repository.save(copia));
    }

    @Transactional
    public void inativar(Long id) {
        CasoTeste entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Caso de teste não encontrado."));
        entity.setAtivo(false);
        repository.save(entity);
    }

    private EscopoValidado validarEscopo(Long sistemaId, Long moduloId, Long submoduloId) {
        Sistema sistema = sistemaRepository.findById(sistemaId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));
        ModuloTeste modulo = moduloRepository.findById(moduloId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Módulo não encontrado."));
        ModuloTeste submodulo = moduloRepository.findById(submoduloId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Submódulo não encontrado."));

        if (!modulo.getSistema().getId().equals(sistema.getId()) || !submodulo.getSistema().getId().equals(sistema.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Módulo e submódulo devem pertencer ao sistema selecionado.");
        }
        if (modulo.getPai() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "moduloId deve ser um módulo raiz.");
        }
        if (submodulo.getPai() == null || !submodulo.getPai().getId().equals(modulo.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "submoduloId deve pertencer ao módulo selecionado.");
        }
        return new EscopoValidado(sistema, modulo, submodulo);
    }

    private void aplicarCamposEditaveis(CasoTeste entity, CasoTesteRequest req) {
        entity.setTitulo(req.titulo().trim());
        entity.setTipo(req.tipo());
        entity.setTipoExecucao(req.tipoExecucao());
        entity.setPrioridade(req.prioridade());
        entity.setPreCondicoesMd(req.preCondicoesMd());
        entity.setPassosMd(req.passosMd().trim());
        entity.setResultadoEsperadoMd(req.resultadoEsperadoMd().trim());
        entity.setPayloadRefId(req.payloadRefId());
        entity.setAtivo(req.ativo() == null ? true : req.ativo());
    }

    private record EscopoValidado(Sistema sistema, ModuloTeste modulo, ModuloTeste submodulo) {}
}