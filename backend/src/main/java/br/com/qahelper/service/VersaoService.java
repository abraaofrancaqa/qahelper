package br.com.qahelper.service;

import br.com.qahelper.dto.DependenciaResponse;
import br.com.qahelper.dto.LiberarRequest;
import br.com.qahelper.dto.VersaoDependenciaResponse;
import br.com.qahelper.dto.VersaoRequest;
import br.com.qahelper.dto.VersaoResponse;
import br.com.qahelper.entity.Sistema;
import br.com.qahelper.entity.StatusVersao;
import br.com.qahelper.entity.Versao;
import br.com.qahelper.exception.ConflitoException;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.SistemaRepository;
import br.com.qahelper.repository.VersaoRepository;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VersaoService {

    private final VersaoRepository repository;
    private final SistemaRepository sistemaRepository;
    private final ObjectProvider<VersaoVinculoProvider> vinculos;

    public VersaoService(VersaoRepository repository, SistemaRepository sistemaRepository,
                         ObjectProvider<VersaoVinculoProvider> vinculos) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.vinculos = vinculos;
    }

    /**
     * Período: aplica-se à data de referência da versão (liberação, quando houver; senão a data prevista).
     * Arquivadas só aparecem com incluirArquivadas=true ou ao filtrar explicitamente por ARQUIVADA.
     */
    @Transactional(readOnly = true)
    public List<VersaoResponse> listar(UUID sistemaId, StatusVersao status, boolean incluirArquivadas,
                                       LocalDate de, LocalDate ate, String busca) {
        Specification<Versao> spec = (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("sistema", JoinType.INNER);
            }
            return cb.conjunction();
        };

        if (sistemaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("sistema").get("id"), sistemaId));
        }
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (!incluirArquivadas && status != StatusVersao.ARQUIVADA) {
            spec = spec.and((root, query, cb) -> cb.isTrue(root.get("ativo")));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("codigoVersao")), like),
                    cb.like(cb.lower(root.get("nome")), like)));
        }
        if (de != null || ate != null) {
            spec = spec.and((root, query, cb) -> {
                Expression<LocalDate> referencia = cb.<LocalDate>coalesce(
                        root.<LocalDate>get("dataLiberacao"), root.<LocalDate>get("dataPrevistaRelease"));
                Predicate p = cb.conjunction();
                if (de != null) {
                    p = cb.and(p, cb.greaterThanOrEqualTo(referencia, de));
                }
                if (ate != null) {
                    p = cb.and(p, cb.lessThanOrEqualTo(referencia, ate));
                }
                return p;
            });
        }

        Comparator<Versao> ordem = Comparator
                .comparing((Versao v) -> v.getSistema().getNome(), String.CASE_INSENSITIVE_ORDER)
                .thenComparing(Versao::getCriadoEm, Comparator.reverseOrder());

        return repository.findAll(spec).stream().sorted(ordem).map(this::resposta).toList();
    }

    @Transactional(readOnly = true)
    public VersaoResponse obter(UUID id) {
        return resposta(buscar(id));
    }

    @Transactional(readOnly = true)
    public VersaoDependenciaResponse dependencias(UUID id) {
        buscar(id);
        List<DependenciaResponse.Item> itens = itensDeVinculo(id);
        long total = itens.stream().mapToLong(DependenciaResponse.Item::quantidade).sum();
        return new VersaoDependenciaResponse(id, total, itens);
    }

    @Transactional
    public VersaoResponse criar(VersaoRequest req) {
        Sistema sistema = sistemaRepository.findById(req.sistemaId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Sistema não encontrado"));
        if (!sistema.isAtivo()) {
            throw new RegraNegocioException("Selecione um sistema ativo", "sistemaId");
        }
        if (req.status() != StatusVersao.PLANEJADA && req.status() != StatusVersao.EM_TESTE) {
            throw new RegraNegocioException("O status inicial deve ser Planejada ou Em teste", "status");
        }

        Versao v = new Versao();
        v.setSistema(sistema);
        v.setStatus(req.status());
        v.setAtivo(true);
        aplicar(v, req);
        validarUnicidade(v);
        return salvar(v);
    }

    @Transactional
    public VersaoResponse atualizar(UUID id, VersaoRequest req) {
        Versao v = buscar(id);
        if (!v.getSistema().getId().equals(req.sistemaId())) {
            throw new RegraNegocioException("Não é possível trocar o sistema de uma versão", "sistemaId");
        }

        boolean fechada = v.getStatus() == StatusVersao.LIBERADA || v.getStatus() == StatusVersao.ARQUIVADA;
        if (fechada) {
            if (req.status() != v.getStatus()) {
                throw new RegraNegocioException("Use as ações Liberar, Arquivar ou Reativar para mudar este status", "status");
            }
        } else if (req.status() != StatusVersao.PLANEJADA && req.status() != StatusVersao.EM_TESTE) {
            throw new RegraNegocioException("Use a ação Liberar ou Arquivar para este status", "status");
        } else {
            v.setStatus(req.status());
        }

        aplicar(v, req);
        if (v.isAtivo()) {
            validarUnicidade(v);
        }
        return salvar(v);
    }

    /** Confirmação acontece na tela; aqui registramos a data de liberação. */
    @Transactional
    public VersaoResponse liberar(UUID id, LiberarRequest req) {
        Versao v = buscar(id);
        if (v.getStatus() != StatusVersao.PLANEJADA && v.getStatus() != StatusVersao.EM_TESTE) {
            throw new RegraNegocioException("Somente versões planejadas ou em teste podem ser liberadas", "status");
        }
        LocalDate data = req != null && req.dataLiberacao() != null ? req.dataLiberacao() : LocalDate.now();
        v.setStatus(StatusVersao.LIBERADA);
        v.setDataLiberacao(data);
        return salvar(v);
    }

    /** Arquivar = status ARQUIVADA + ativo=false (nunca exclui; mantém histórico e exportação). */
    @Transactional
    public VersaoResponse arquivar(UUID id) {
        Versao v = buscar(id);
        v.setStatus(StatusVersao.ARQUIVADA);
        v.setAtivo(false);
        return salvar(v);
    }

    /** Reativar devolve a versão a LIBERADA (se tiver data de liberação) ou PLANEJADA. */
    @Transactional
    public VersaoResponse reativar(UUID id) {
        Versao v = buscar(id);
        if (v.getStatus() != StatusVersao.ARQUIVADA) {
            return resposta(v);
        }
        if (!v.getSistema().isAtivo()) {
            throw new RegraNegocioException("Reative o sistema antes de reativar esta versão", "sistemaId");
        }
        v.setStatus(v.getDataLiberacao() != null ? StatusVersao.LIBERADA : StatusVersao.PLANEJADA);
        v.setAtivo(true);
        validarUnicidade(v);
        return salvar(v);
    }

    private Versao buscar(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Versão não encontrada"));
    }

    private void aplicar(Versao v, VersaoRequest req) {
        v.setCodigoVersao(req.codigoVersao().trim());
        v.setNome(req.nome() == null || req.nome().isBlank() ? null : req.nome().trim());
        v.setDataPrevistaRelease(req.dataPrevistaRelease());
        v.setNotasMd(req.notasMd() == null || req.notasMd().isBlank() ? null : req.notasMd());
    }

    /** Regra: não pode haver duas versões ativas com o mesmo código no mesmo sistema. */
    private void validarUnicidade(Versao v) {
        UUID sistemaId = v.getSistema().getId();
        boolean emUso = v.getId() == null
                ? repository.existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrue(sistemaId, v.getCodigoVersao())
                : repository.existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrueAndIdNot(
                        sistemaId, v.getCodigoVersao(), v.getId());
        if (emUso) {
            throw new ConflitoException("Já existe uma versão ativa com este código neste sistema", "codigoVersao");
        }
    }

    private VersaoResponse salvar(Versao v) {
        try {
            return resposta(repository.saveAndFlush(v));
        } catch (DataIntegrityViolationException e) {
            throw new ConflitoException("Já existe uma versão ativa com este código neste sistema", "codigoVersao");
        }
    }

    private VersaoResponse resposta(Versao v) {
        return VersaoResponse.de(v, itensDeVinculo(v.getId()));
    }

    private List<DependenciaResponse.Item> itensDeVinculo(UUID versaoId) {
        return vinculos.orderedStream()
                .map(p -> new DependenciaResponse.Item(p.nome(), p.contar(versaoId)))
                .filter(i -> i.quantidade() > 0)
                .toList();
    }
}
