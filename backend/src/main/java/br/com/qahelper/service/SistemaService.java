package br.com.qahelper.service;

import br.com.qahelper.dto.DependenciaResponse;
import br.com.qahelper.dto.SistemaRequest;
import br.com.qahelper.dto.SistemaResponse;
import br.com.qahelper.entity.Sistema;
import br.com.qahelper.entity.TipoAplicacao;
import br.com.qahelper.exception.ConflitoException;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.SistemaRepository;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SistemaService {

    private final SistemaRepository repository;
    private final ObjectProvider<SistemaDependenciaProvider> dependencias;

    public SistemaService(SistemaRepository repository, ObjectProvider<SistemaDependenciaProvider> dependencias) {
        this.repository = repository;
        this.dependencias = dependencias;
    }

    @Transactional(readOnly = true)
    public List<SistemaResponse> listar(String busca, TipoAplicacao tipo, String status) {
        Boolean ativo = switch (status == null ? "ativos" : status.toLowerCase(Locale.ROOT)) {
            case "ativos" -> Boolean.TRUE;
            case "inativos" -> Boolean.FALSE;
            case "todos" -> null;
            default -> throw new RegraNegocioException("Status inválido: use ativos, inativos ou todos", "status");
        };

        Specification<Sistema> spec = (root, query, cb) -> cb.conjunction();
        if (ativo != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("ativo"), ativo));
        }
        if (tipo != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("tipoAplicacao"), tipo));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("nome")), like),
                    cb.like(cb.lower(root.get("sigla")), like)));
        }

        return repository.findAll(spec, Sort.by(Sort.Order.asc("nome").ignoreCase()))
                .stream().map(SistemaResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public SistemaResponse obter(UUID id) {
        return SistemaResponse.de(buscar(id));
    }

    @Transactional
    public SistemaResponse criar(SistemaRequest req) {
        Sistema s = new Sistema();
        aplicar(s, req);
        s.setAtivo(true);
        validarUnicidade(s);
        return salvar(s);
    }

    @Transactional
    public SistemaResponse atualizar(UUID id, SistemaRequest req) {
        Sistema s = buscar(id);
        aplicar(s, req);
        if (s.isAtivo()) {
            validarUnicidade(s);
        }
        return salvar(s);
    }

    @Transactional
    public SistemaResponse inativar(UUID id) {
        Sistema s = buscar(id);
        s.setAtivo(false);
        return salvar(s);
    }

    @Transactional
    public SistemaResponse reativar(UUID id) {
        Sistema s = buscar(id);
        if (!s.isAtivo()) {
            s.setAtivo(true);
            validarUnicidade(s);
        }
        return salvar(s);
    }

    @Transactional(readOnly = true)
    public DependenciaResponse dependencias(UUID id) {
        buscar(id);
        List<DependenciaResponse.Item> itens = dependencias.orderedStream()
                .map(p -> new DependenciaResponse.Item(p.nome(), p.contar(id)))
                .filter(i -> i.quantidade() > 0)
                .toList();
        long total = itens.stream().mapToLong(DependenciaResponse.Item::quantidade).sum();
        return new DependenciaResponse(id, total, itens);
    }

    private Sistema buscar(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Sistema não encontrado"));
    }

    private void aplicar(Sistema s, SistemaRequest req) {
        validarRepositorio(req.repositorioUrl());
        s.setNome(req.nome().trim());
        s.setSigla(req.sigla().trim().toUpperCase(Locale.ROOT));
        s.setTipoAplicacao(req.tipoAplicacao());
        s.setRepositorioUrl(req.repositorioUrl() == null || req.repositorioUrl().isBlank()
                ? null : req.repositorioUrl().trim());
        s.setDescricaoMd(req.descricaoMd() == null || req.descricaoMd().isBlank() ? null : req.descricaoMd());
    }

    /** Regra: não pode haver dois sistemas ativos com o mesmo nome ou a mesma sigla. */
    private void validarUnicidade(Sistema s) {
        boolean novo = s.getId() == null;
        boolean nomeEmUso = novo
                ? repository.existsByNomeIgnoreCaseAndAtivoTrue(s.getNome())
                : repository.existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(s.getNome(), s.getId());
        if (nomeEmUso) {
            throw new ConflitoException("Já existe um sistema ativo com este nome", "nome");
        }
        boolean siglaEmUso = novo
                ? repository.existsBySiglaIgnoreCaseAndAtivoTrue(s.getSigla())
                : repository.existsBySiglaIgnoreCaseAndAtivoTrueAndIdNot(s.getSigla(), s.getId());
        if (siglaEmUso) {
            throw new ConflitoException("Já existe um sistema ativo com esta sigla", "sigla");
        }
    }

    /** Regra de segurança: a URL do repositório não pode carregar credenciais. */
    private void validarRepositorio(String url) {
        if (url == null || url.isBlank()) {
            return;
        }
        URI uri;
        try {
            uri = new URI(url.trim());
        } catch (URISyntaxException e) {
            throw new RegraNegocioException("URL do repositório inválida", "repositorioUrl");
        }
        String esquema = uri.getScheme();
        boolean http = esquema != null && (esquema.equalsIgnoreCase("http") || esquema.equalsIgnoreCase("https"));
        if (!http || uri.getHost() == null) {
            throw new RegraNegocioException("Informe uma URL http ou https válida", "repositorioUrl");
        }
        String query = uri.getQuery() == null ? "" : uri.getQuery().toLowerCase(Locale.ROOT);
        if (uri.getUserInfo() != null || query.contains("token") || query.contains("password")
                || query.contains("senha") || query.contains("secret")) {
            throw new RegraNegocioException("A URL não pode conter usuário, senha ou token", "repositorioUrl");
        }
    }

    private SistemaResponse salvar(Sistema s) {
        try {
            return SistemaResponse.de(repository.saveAndFlush(s));
        } catch (DataIntegrityViolationException e) {
            // Corrida entre duas requisições: o índice único parcial do banco barrou a duplicidade.
            throw new ConflitoException("Já existe um sistema ativo com este nome ou sigla", null);
        }
    }
}
