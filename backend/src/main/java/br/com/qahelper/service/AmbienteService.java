package br.com.qahelper.service;

import br.com.qahelper.dto.AmbienteDependenciaResponse;
import br.com.qahelper.dto.AmbienteRequest;
import br.com.qahelper.dto.AmbienteResponse;
import br.com.qahelper.dto.DependenciaResponse;
import br.com.qahelper.entity.Ambiente;
import br.com.qahelper.entity.Sistema;
import br.com.qahelper.entity.TipoAmbiente;
import br.com.qahelper.exception.ConflitoException;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.AmbienteRepository;
import br.com.qahelper.repository.SistemaRepository;
import br.com.qahelper.util.SegredoDetector;
import br.com.qahelper.util.UrlSegura;
import jakarta.persistence.criteria.JoinType;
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
public class AmbienteService {

    private final AmbienteRepository repository;
    private final SistemaRepository sistemaRepository;
    private final ObjectProvider<AmbienteDependenciaProvider> dependencias;

    public AmbienteService(AmbienteRepository repository, SistemaRepository sistemaRepository,
                           ObjectProvider<AmbienteDependenciaProvider> dependencias) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.dependencias = dependencias;
    }

    @Transactional(readOnly = true)
    public List<AmbienteResponse> listar(UUID sistemaId, TipoAmbiente tipo, String status, String busca) {
        Boolean ativo = switch (status == null ? "ativos" : status.toLowerCase(Locale.ROOT)) {
            case "ativos" -> Boolean.TRUE;
            case "inativos" -> Boolean.FALSE;
            case "todos" -> null;
            default -> throw new RegraNegocioException("Status inválido: use ativos, inativos ou todos", "status");
        };

        Specification<Ambiente> spec = (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("sistema", JoinType.INNER);
            }
            return cb.conjunction();
        };
        if (sistemaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("sistema").get("id"), sistemaId));
        }
        if (tipo != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("tipo"), tipo));
        }
        if (ativo != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("ativo"), ativo));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("nome")), like),
                    cb.like(cb.lower(root.get("codigo")), like),
                    cb.like(cb.lower(root.get("baseUrl")), like)));
        }

        Comparator<Ambiente> ordem = Comparator
                .comparing((Ambiente a) -> a.getSistema().getNome(), String.CASE_INSENSITIVE_ORDER)
                .thenComparing(Ambiente::getTipo)
                .thenComparing(Ambiente::getCodigo);

        return repository.findAll(spec).stream().sorted(ordem).map(AmbienteResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public AmbienteResponse obter(UUID id) {
        return AmbienteResponse.de(buscar(id));
    }

    @Transactional(readOnly = true)
    public AmbienteDependenciaResponse dependencias(UUID id) {
        buscar(id);
        List<DependenciaResponse.Item> itens = dependencias.orderedStream()
                .map(p -> new DependenciaResponse.Item(p.nome(), p.contar(id)))
                .filter(i -> i.quantidade() > 0)
                .toList();
        long total = itens.stream().mapToLong(DependenciaResponse.Item::quantidade).sum();
        return new AmbienteDependenciaResponse(id, total, itens);
    }

    @Transactional
    public AmbienteResponse criar(AmbienteRequest req) {
        Sistema sistema = sistemaRepository.findById(req.sistemaId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Sistema não encontrado"));
        if (!sistema.isAtivo()) {
            throw new RegraNegocioException("Selecione um sistema ativo", "sistemaId");
        }
        Ambiente a = new Ambiente();
        a.setSistema(sistema);
        a.setAtivo(true);
        aplicar(a, req);
        validarUnicidade(a);
        return salvar(a);
    }

    @Transactional
    public AmbienteResponse atualizar(UUID id, AmbienteRequest req) {
        Ambiente a = buscar(id);
        if (!a.getSistema().getId().equals(req.sistemaId())) {
            throw new RegraNegocioException("Não é possível trocar o sistema de um ambiente", "sistemaId");
        }
        aplicar(a, req);
        if (a.isAtivo()) {
            validarUnicidade(a);
        }
        return salvar(a);
    }

    @Transactional
    public AmbienteResponse inativar(UUID id) {
        Ambiente a = buscar(id);
        a.setAtivo(false);
        return salvar(a);
    }

    @Transactional
    public AmbienteResponse reativar(UUID id) {
        Ambiente a = buscar(id);
        if (!a.isAtivo()) {
            if (!a.getSistema().isAtivo()) {
                throw new RegraNegocioException("Reative o sistema antes de reativar este ambiente", "sistemaId");
            }
            a.setAtivo(true);
            validarUnicidade(a);
        }
        return salvar(a);
    }

    private Ambiente buscar(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Ambiente não encontrado"));
    }

    private void aplicar(Ambiente a, AmbienteRequest req) {
        UrlSegura.validar(req.baseUrl(), "baseUrl");
        SegredoDetector.detectar(req.descricaoMd()).ifPresent(motivo -> {
            throw new RegraNegocioException("A descrição parece conter " + motivo
                    + ". Remova o segredo: credenciais ficam em Usuários e Credenciais por Ambiente", "descricaoMd");
        });

        a.setNome(req.nome().trim());
        a.setCodigo(req.codigo().trim().toUpperCase(Locale.ROOT));
        a.setTipo(req.tipo());
        a.setBaseUrl(req.baseUrl() == null || req.baseUrl().isBlank() ? null : req.baseUrl().trim());
        a.setDescricaoMd(req.descricaoMd() == null || req.descricaoMd().isBlank() ? null : req.descricaoMd());
    }

    /** Regra: não pode haver dois ambientes ativos com o mesmo código no mesmo sistema. */
    private void validarUnicidade(Ambiente a) {
        UUID sistemaId = a.getSistema().getId();
        boolean emUso = a.getId() == null
                ? repository.existsBySistemaIdAndCodigoIgnoreCaseAndAtivoTrue(sistemaId, a.getCodigo())
                : repository.existsBySistemaIdAndCodigoIgnoreCaseAndAtivoTrueAndIdNot(sistemaId, a.getCodigo(), a.getId());
        if (emUso) {
            throw new ConflitoException("Já existe um ambiente ativo com este código neste sistema", "codigo");
        }
    }

    private AmbienteResponse salvar(Ambiente a) {
        try {
            return AmbienteResponse.de(repository.saveAndFlush(a));
        } catch (DataIntegrityViolationException e) {
            throw new ConflitoException("Já existe um ambiente ativo com este código neste sistema", "codigo");
        }
    }
}
