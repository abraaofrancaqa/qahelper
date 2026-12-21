package br.com.qahelper.service;

import br.com.qahelper.dto.DependenciaResponse;
import br.com.qahelper.dto.MembroDependenciaResponse;
import br.com.qahelper.dto.MembroRequest;
import br.com.qahelper.dto.MembroResponse;
import br.com.qahelper.entity.MembroTime;
import br.com.qahelper.entity.PapelMembro;
import br.com.qahelper.exception.ConflitoException;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.MembroTimeRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MembroTimeService {

    private final MembroTimeRepository repository;
    private final ObjectProvider<MembroDependenciaProvider> dependencias;

    public MembroTimeService(MembroTimeRepository repository, ObjectProvider<MembroDependenciaProvider> dependencias) {
        this.repository = repository;
        this.dependencias = dependencias;
    }

    /**
     * ordem=nome (padrão) para a tela; ordem=id devolve por id crescente, que é a ordem usada no
     * pré-preenchimento de Registros de Daily (membros ativos).
     */
    @Transactional(readOnly = true)
    public List<MembroResponse> listar(String busca, PapelMembro papel, String status, String ordem) {
        Boolean ativo = switch (status == null ? "ativos" : status.toLowerCase(Locale.ROOT)) {
            case "ativos" -> Boolean.TRUE;
            case "inativos" -> Boolean.FALSE;
            case "todos" -> null;
            default -> throw new RegraNegocioException("Status inválido: use ativos, inativos ou todos", "status");
        };

        Specification<MembroTime> spec = (root, query, cb) -> cb.conjunction();
        if (ativo != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("ativo"), ativo));
        }
        if (papel != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("papel"), papel));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("nome")), like),
                    cb.like(cb.lower(root.get("email")), like),
                    cb.like(cb.lower(root.get("frenteAtuacao")), like)));
        }

        Sort sort = "id".equalsIgnoreCase(ordem)
                ? Sort.by(Sort.Order.asc("id"))
                : Sort.by(Sort.Order.asc("nome").ignoreCase(), Sort.Order.asc("id"));

        return repository.findAll(spec, sort).stream().map(MembroResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public MembroResponse obter(Long id) {
        return MembroResponse.de(buscar(id));
    }

    @Transactional(readOnly = true)
    public MembroDependenciaResponse dependencias(Long id) {
        buscar(id);
        List<DependenciaResponse.Item> itens = dependencias.orderedStream()
                .map(p -> new DependenciaResponse.Item(p.nome(), p.contar(id)))
                .filter(i -> i.quantidade() > 0)
                .toList();
        long total = itens.stream().mapToLong(DependenciaResponse.Item::quantidade).sum();
        return new MembroDependenciaResponse(id, total, itens);
    }

    @Transactional
    public MembroResponse criar(MembroRequest req) {
        MembroTime m = new MembroTime();
        aplicar(m, req);
        m.setAtivo(true);
        validarUnicidade(m);
        return salvar(m);
    }

    @Transactional
    public MembroResponse atualizar(Long id, MembroRequest req) {
        MembroTime m = buscar(id);
        aplicar(m, req);
        if (m.isAtivo()) {
            validarUnicidade(m);
        }
        return salvar(m);
    }

    @Transactional
    public MembroResponse inativar(Long id) {
        MembroTime m = buscar(id);
        m.setAtivo(false);
        return salvar(m);
    }

    @Transactional
    public MembroResponse reativar(Long id) {
        MembroTime m = buscar(id);
        if (!m.isAtivo()) {
            m.setAtivo(true);
            validarUnicidade(m);
        }
        return salvar(m);
    }

    private MembroTime buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Membro não encontrado"));
    }

    private void aplicar(MembroTime m, MembroRequest req) {
        m.setNome(req.nome().trim());
        m.setEmail(req.email() == null || req.email().isBlank() ? null : req.email().trim().toLowerCase(Locale.ROOT));
        m.setPapel(req.papel());
        m.setFrenteAtuacao(req.frenteAtuacao() == null || req.frenteAtuacao().isBlank() ? null : req.frenteAtuacao().trim());
        m.setObservacoesMd(req.observacoesMd() == null || req.observacoesMd().isBlank() ? null : req.observacoesMd());
    }

    /** Regra: sem e-mail ativo repetido e sem dois ativos com o mesmo nome + papel. */
    private void validarUnicidade(MembroTime m) {
        boolean novo = m.getId() == null;

        if (m.getEmail() != null) {
            boolean emailEmUso = novo
                    ? repository.existsByEmailIgnoreCaseAndAtivoTrue(m.getEmail())
                    : repository.existsByEmailIgnoreCaseAndAtivoTrueAndIdNot(m.getEmail(), m.getId());
            if (emailEmUso) {
                throw new ConflitoException("Já existe um membro ativo com este e-mail", "email");
            }
        }

        boolean nomePapelEmUso = novo
                ? repository.existsByNomeIgnoreCaseAndPapelAndAtivoTrue(m.getNome(), m.getPapel())
                : repository.existsByNomeIgnoreCaseAndPapelAndAtivoTrueAndIdNot(m.getNome(), m.getPapel(), m.getId());
        if (nomePapelEmUso) {
            throw new ConflitoException("Já existe um membro ativo com este nome e papel", "nome");
        }
    }

    private MembroResponse salvar(MembroTime m) {
        try {
            return MembroResponse.de(repository.saveAndFlush(m));
        } catch (DataIntegrityViolationException e) {
            // Corrida entre requisições: o índice único parcial do banco barrou a duplicidade.
            throw new ConflitoException("Já existe um membro ativo com este e-mail ou com este nome e papel", null);
        }
    }
}
