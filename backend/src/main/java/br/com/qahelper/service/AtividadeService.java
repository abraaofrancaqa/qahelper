package br.com.qahelper.service;

import br.com.qahelper.dto.AtividadeRequest;
import br.com.qahelper.dto.AtividadeResponse;
import br.com.qahelper.entity.Atividade;
import br.com.qahelper.entity.MembroTime;
import br.com.qahelper.entity.PrioridadeAtividade;
import br.com.qahelper.entity.Sistema;
import br.com.qahelper.entity.StatusAtividade;
import br.com.qahelper.entity.Versao;
import br.com.qahelper.exception.ConflitoException;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.AtividadeRepository;
import br.com.qahelper.repository.MembroTimeRepository;
import br.com.qahelper.repository.PontoAtencaoRepository;
import br.com.qahelper.repository.RegistroDailyRepository;
import br.com.qahelper.repository.SistemaRepository;
import br.com.qahelper.repository.VersaoRepository;
import br.com.qahelper.util.SegredoDetector;
import jakarta.persistence.criteria.JoinType;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AtividadeService {

    private final AtividadeRepository repository;
    private final MembroTimeRepository membroRepository;
    private final SistemaRepository sistemaRepository;
    private final VersaoRepository versaoRepository;
    private final RegistroDailyRepository dailyRepository;
    private final PontoAtencaoRepository pontoRepository;

    public AtividadeService(AtividadeRepository repository, MembroTimeRepository membroRepository,
                            SistemaRepository sistemaRepository, VersaoRepository versaoRepository,
                            RegistroDailyRepository dailyRepository, PontoAtencaoRepository pontoRepository) {
        this.repository = repository;
        this.membroRepository = membroRepository;
        this.sistemaRepository = sistemaRepository;
        this.versaoRepository = versaoRepository;
        this.dailyRepository = dailyRepository;
        this.pontoRepository = pontoRepository;
    }

    @Transactional(readOnly = true)
    public List<AtividadeResponse> listar(String busca, StatusAtividade status, PrioridadeAtividade prioridade,
                                          UUID sistemaId, UUID versaoId, Long membroId) {
        Specification<Atividade> spec = comJoins();
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (prioridade != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("prioridade"), prioridade));
        }
        if (sistemaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("sistema").get("id"), sistemaId));
        }
        if (versaoId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("versao").get("id"), versaoId));
        }
        if (membroId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("membro").get("id"), membroId));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("titulo")), like),
                    cb.like(cb.lower(root.get("descricaoMd")), like)));
        }
        return repository.findAll(spec, Sort.by(Sort.Order.desc("atualizadoEm")))
                .stream().map(AtividadeResponse::de).toList();
    }

    /** Fonte do botão "Atividades" da daily: só FINALIZADA, da conclusão mais recente para a mais antiga. */
    @Transactional(readOnly = true)
    public List<AtividadeResponse> finalizadas(String busca, UUID sistemaId, int limite) {
        Specification<Atividade> spec = comJoins()
                .and((root, query, cb) -> cb.equal(root.get("status"), StatusAtividade.FINALIZADA));
        if (sistemaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("sistema").get("id"), sistemaId));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("titulo")), like));
        }
        int tamanho = Math.max(1, Math.min(limite, 200));
        var pagina = PageRequest.of(0, tamanho, Sort.by(Sort.Order.desc("dataConclusao"), Sort.Order.desc("id")));
        return repository.findAll(spec, pagina).stream().map(AtividadeResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public AtividadeResponse obter(UUID id) {
        return AtividadeResponse.de(buscar(id));
    }

    @Transactional
    public AtividadeResponse criar(AtividadeRequest req) {
        Atividade a = new Atividade();
        aplicar(a, req);
        return AtividadeResponse.de(repository.saveAndFlush(a));
    }

    @Transactional
    public AtividadeResponse atualizar(UUID id, AtividadeRequest req) {
        Atividade a = buscar(id);
        aplicar(a, req);
        return AtividadeResponse.de(repository.saveAndFlush(a));
    }

    @Transactional
    public AtividadeResponse alterarStatus(UUID id, StatusAtividade status) {
        Atividade a = buscar(id);
        definirStatus(a, status);
        return AtividadeResponse.de(repository.saveAndFlush(a));
    }

    /** Sem campo "ativo" na spec: só exclui se nenhuma daily usa a atividade (preserva o histórico). */
    @Transactional
    public void excluir(UUID id) {
        Atividade a = buscar(id);
        long dailies = dailyRepository.countByAtividadesId(id);
        if (dailies > 0) {
            throw new ConflitoException("Esta atividade está vinculada a " + dailies
                    + (dailies == 1 ? " daily" : " dailies") + " e não pode ser excluída", null);
        }
        long pontos = pontoRepository.countByOrigemAtividadeId(id);
        if (pontos > 0) {
            throw new ConflitoException("Esta atividade é a origem de " + pontos
                    + (pontos == 1 ? " ponto de atenção" : " pontos de atenção") + " e não pode ser excluída", null);
        }
        repository.delete(a);
    }

    private Specification<Atividade> comJoins() {
        return (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("membro", JoinType.INNER);
                root.fetch("sistema", JoinType.LEFT);
                root.fetch("versao", JoinType.LEFT);
            }
            return cb.conjunction();
        };
    }

    private Atividade buscar(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Atividade não encontrada"));
    }

    private void aplicar(Atividade a, AtividadeRequest req) {
        // Regra de segurança global: nada de senhas, tokens ou Authorization: Bearer em campos Markdown.
        SegredoDetector.detectar(req.descricaoMd()).ifPresent(motivo -> {
            throw new RegraNegocioException("A descrição parece conter " + motivo
                    + ". Remova o segredo ou troque por um marcador, como <TOKEN>", "descricaoMd");
        });
        SegredoDetector.detectar(req.titulo()).ifPresent(motivo -> {
            throw new RegraNegocioException("O título parece conter " + motivo + ". Remova o segredo", "titulo");
        });

        MembroTime membro = membroRepository.findById(req.membroId())
                .orElseThrow(() -> new RegraNegocioException("Responsável não encontrado", "membroId"));
        Long membroAtualId = a.getMembro() == null ? null : a.getMembro().getId();
        if (!membro.isAtivo() && !membro.getId().equals(membroAtualId)) {
            throw new RegraNegocioException("Selecione um membro ativo", "membroId");
        }

        Versao versao = null;
        if (req.versaoId() != null) {
            versao = versaoRepository.findById(req.versaoId())
                    .orElseThrow(() -> new RegraNegocioException("Versão não encontrada", "versaoId"));
        }
        Sistema sistema = null;
        if (req.sistemaId() != null) {
            sistema = sistemaRepository.findById(req.sistemaId())
                    .orElseThrow(() -> new RegraNegocioException("Sistema não encontrado", "sistemaId"));
        }
        if (versao != null) {
            if (sistema == null) {
                sistema = versao.getSistema();
            } else if (!versao.getSistema().getId().equals(sistema.getId())) {
                throw new RegraNegocioException("A versão selecionada não pertence a este sistema", "versaoId");
            }
        }
        UUID sistemaAtualId = a.getSistema() == null ? null : a.getSistema().getId();
        if (sistema != null && !sistema.isAtivo() && !sistema.getId().equals(sistemaAtualId)) {
            throw new RegraNegocioException("Selecione um sistema ativo", "sistemaId");
        }
        UUID versaoAtualId = a.getVersao() == null ? null : a.getVersao().getId();
        if (versao != null && !versao.isAtivo() && !versao.getId().equals(versaoAtualId)) {
            throw new RegraNegocioException("Selecione uma versão ativa", "versaoId");
        }

        a.setTitulo(req.titulo().trim());
        a.setMembro(membro);
        a.setSistema(sistema);
        a.setVersao(versao);
        a.setPrioridade(req.prioridade());
        a.setDescricaoMd(req.descricaoMd() == null || req.descricaoMd().isBlank() ? null : req.descricaoMd());
        definirStatus(a, req.status());
    }

    /** data_conclusao é preenchida ao entrar em FINALIZADA e limpa ao sair dela. */
    private void definirStatus(Atividade a, StatusAtividade novo) {
        if (novo == StatusAtividade.FINALIZADA) {
            if (a.getStatus() != StatusAtividade.FINALIZADA || a.getDataConclusao() == null) {
                a.setDataConclusao(Instant.now());
            }
        } else {
            a.setDataConclusao(null);
        }
        a.setStatus(novo);
    }
}
