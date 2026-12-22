package br.com.qahelper.service;

import br.com.qahelper.dto.PontoAtencaoRapidoRequest;
import br.com.qahelper.dto.PontoAtencaoRequest;
import br.com.qahelper.dto.PontoAtencaoResponse;
import br.com.qahelper.entity.Ambiente;
import br.com.qahelper.entity.Atividade;
import br.com.qahelper.entity.MembroTime;
import br.com.qahelper.entity.PontoAtencao;
import br.com.qahelper.entity.PrioridadeAtividade;
import br.com.qahelper.entity.Sistema;
import br.com.qahelper.entity.SeveridadePonto;
import br.com.qahelper.entity.StatusAtividade;
import br.com.qahelper.entity.StatusPonto;
import br.com.qahelper.entity.Versao;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.AmbienteRepository;
import br.com.qahelper.repository.AtividadeRepository;
import br.com.qahelper.repository.MembroTimeRepository;
import br.com.qahelper.repository.PontoAtencaoRepository;
import br.com.qahelper.repository.SistemaRepository;
import br.com.qahelper.repository.VersaoRepository;
import br.com.qahelper.util.SegredoDetector;
import jakarta.persistence.criteria.JoinType;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.jpa.domain.Specification;

@Service
public class PontoAtencaoService {

    private static final Set<StatusPonto> ABERTOS = Set.of(StatusPonto.ABERTO, StatusPonto.EM_TRATAMENTO);

    private final PontoAtencaoRepository repository;
    private final SistemaRepository sistemaRepository;
    private final VersaoRepository versaoRepository;
    private final AmbienteRepository ambienteRepository;
    private final MembroTimeRepository membroRepository;
    private final AtividadeRepository atividadeRepository;

    public PontoAtencaoService(PontoAtencaoRepository repository, SistemaRepository sistemaRepository,
                               VersaoRepository versaoRepository, AmbienteRepository ambienteRepository,
                               MembroTimeRepository membroRepository, AtividadeRepository atividadeRepository) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.versaoRepository = versaoRepository;
        this.ambienteRepository = ambienteRepository;
        this.membroRepository = membroRepository;
        this.atividadeRepository = atividadeRepository;
    }

    /**
     * Por padrão só itens ABERTO / EM_TRATAMENTO. Resolvidos e descartados continuam consultáveis:
     * filtrando por esse status ou com incluirEncerrados=true. Ordem: abertos primeiro, por severidade.
     */
    @Transactional(readOnly = true)
    public List<PontoAtencaoResponse> listar(String busca, StatusPonto status, SeveridadePonto severidade,
                                             UUID sistemaId, UUID versaoId, UUID ambienteId, Long responsavelId,
                                             boolean incluirEncerrados) {
        Specification<PontoAtencao> spec = comJoins();
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        } else if (!incluirEncerrados) {
            spec = spec.and((root, query, cb) -> root.get("status").in(ABERTOS));
        }
        if (severidade != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("severidade"), severidade));
        }
        if (sistemaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("sistema").get("id"), sistemaId));
        }
        if (versaoId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("versao").get("id"), versaoId));
        }
        if (ambienteId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("ambiente").get("id"), ambienteId));
        }
        if (responsavelId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("responsavel").get("id"), responsavelId));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("titulo")), like),
                    cb.like(cb.lower(root.get("detalhesMd")), like)));
        }
        return repository.findAll(spec).stream().sorted(ordemPadrao()).map(PontoAtencaoResponse::de).toList();
    }

    /** Fonte do botão "Pontos de atenção" da daily: ABERTO / EM_TRATAMENTO, CRITICA → ALTA → ATENCAO. */
    @Transactional(readOnly = true)
    public List<PontoAtencaoResponse> abertos(String busca, int limite) {
        Specification<PontoAtencao> spec = comJoins()
                .and((root, query, cb) -> root.get("status").in(ABERTOS));
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("titulo")), like));
        }
        int maximo = Math.max(1, Math.min(limite, 200));
        return repository.findAll(spec).stream().sorted(ordemPadrao()).limit(maximo).map(PontoAtencaoResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public PontoAtencaoResponse obter(UUID id) {
        return PontoAtencaoResponse.de(buscar(id));
    }

    @Transactional
    public PontoAtencaoResponse criar(PontoAtencaoRequest req) {
        PontoAtencao p = new PontoAtencao();
        aplicar(p, req);
        return PontoAtencaoResponse.de(repository.saveAndFlush(p));
    }

    @Transactional
    public PontoAtencaoResponse atualizar(UUID id, PontoAtencaoRequest req) {
        PontoAtencao p = buscar(id);
        aplicar(p, req);
        return PontoAtencaoResponse.de(repository.saveAndFlush(p));
    }

    @Transactional
    public PontoAtencaoResponse alterarStatus(UUID id, StatusPonto status) {
        PontoAtencao p = buscar(id);
        p.setStatus(status);
        return PontoAtencaoResponse.de(repository.saveAndFlush(p));
    }

    /**
     * Criação rápida na daily: severidade CRITICA e status ABERTO. Por padrão gera, na mesma transação,
     * a atividade CRITICA / A_FAZER em Minhas Atividades e a vincula por origem_atividade_id.
     * A atividade exige responsável; sem responsável, só o ponto pode ser criado.
     */
    @Transactional
    public PontoAtencaoResponse criarRapido(PontoAtencaoRapidoRequest req) {
        boolean gerarAtividade = req.gerarAtividade() == null || req.gerarAtividade();
        if (gerarAtividade && req.responsavelId() == null) {
            throw new RegraNegocioException(
                    "Selecione o responsável para gerar a atividade correspondente (ou desmarque a opção)", "responsavelId");
        }
        validarSegredos(req.titulo(), req.detalhesMd(), "detalhesMd");

        MembroTime responsavel = resolverResponsavel(req.responsavelId(), null);
        Contexto ctx = resolverContexto(req.sistemaId(), req.versaoId(), null, null);

        PontoAtencao p = new PontoAtencao();
        p.setTitulo(req.titulo().trim());
        p.setDetalhesMd(req.detalhesMd());
        p.setSeveridade(SeveridadePonto.CRITICA);
        p.setStatus(StatusPonto.ABERTO);
        p.setResponsavel(responsavel);
        p.setSistema(ctx.sistema());
        p.setVersao(ctx.versao());

        if (gerarAtividade) {
            Atividade a = new Atividade();
            a.setTitulo(req.titulo().trim());
            a.setMembro(responsavel);
            a.setSistema(ctx.sistema());
            a.setVersao(ctx.versao());
            a.setStatus(StatusAtividade.A_FAZER);
            a.setPrioridade(PrioridadeAtividade.CRITICA);
            a.setDescricaoMd(req.detalhesMd());
            p.setOrigemAtividade(atividadeRepository.saveAndFlush(a));
        }
        return PontoAtencaoResponse.de(repository.saveAndFlush(p));
    }

    private Comparator<PontoAtencao> ordemPadrao() {
        return Comparator
                .comparingInt((PontoAtencao p) -> ABERTOS.contains(p.getStatus()) ? 0 : 1)
                .thenComparingInt(p -> switch (p.getSeveridade()) {
                    case CRITICA -> 0;
                    case ALTA -> 1;
                    case ATENCAO -> 2;
                })
                .thenComparing(PontoAtencao::getAtualizadoEm, Comparator.reverseOrder());
    }

    private Specification<PontoAtencao> comJoins() {
        return (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("sistema", JoinType.LEFT);
                root.fetch("versao", JoinType.LEFT);
                root.fetch("ambiente", JoinType.LEFT);
                root.fetch("responsavel", JoinType.LEFT);
                root.fetch("origemAtividade", JoinType.LEFT);
            }
            return cb.conjunction();
        };
    }

    private PontoAtencao buscar(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Ponto de atenção não encontrado"));
    }

    private void aplicar(PontoAtencao p, PontoAtencaoRequest req) {
        validarSegredos(req.titulo(), req.detalhesMd(), "detalhesMd");

        Long responsavelAtualId = p.getResponsavel() == null ? null : p.getResponsavel().getId();
        MembroTime responsavel = resolverResponsavel(req.responsavelId(), responsavelAtualId);
        Contexto ctx = resolverContexto(req.sistemaId(), req.versaoId(), req.ambienteId(), p);

        Atividade origem = null;
        if (req.origemAtividadeId() != null) {
            origem = atividadeRepository.findById(req.origemAtividadeId())
                    .orElseThrow(() -> new RegraNegocioException("Atividade de origem não encontrada", "origemAtividadeId"));
        }

        p.setTitulo(req.titulo().trim());
        p.setSistema(ctx.sistema());
        p.setVersao(ctx.versao());
        p.setAmbiente(ctx.ambiente());
        p.setResponsavel(responsavel);
        p.setSeveridade(req.severidade());
        p.setStatus(req.status());
        p.setOrigemAtividade(origem);
        p.setDetalhesMd(req.detalhesMd());
    }

    private void validarSegredos(String titulo, String detalhesMd, String campoDetalhes) {
        // Regra de segurança global: nada de senhas, tokens ou Authorization: Bearer em campos Markdown.
        SegredoDetector.detectar(detalhesMd).ifPresent(motivo -> {
            throw new RegraNegocioException("Os detalhes parecem conter " + motivo
                    + ". Remova o segredo ou troque por um marcador, como <TOKEN>", campoDetalhes);
        });
        SegredoDetector.detectar(titulo).ifPresent(motivo -> {
            throw new RegraNegocioException("O título parece conter " + motivo + ". Remova o segredo", "titulo");
        });
    }

    private MembroTime resolverResponsavel(Long id, Long atualId) {
        if (id == null) {
            return null;
        }
        MembroTime m = membroRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Responsável não encontrado", "responsavelId"));
        if (!m.isAtivo() && !id.equals(atualId)) {
            throw new RegraNegocioException("Selecione um membro ativo", "responsavelId");
        }
        return m;
    }

    private record Contexto(Sistema sistema, Versao versao, Ambiente ambiente) {
    }

    /** Sistema, versão e ambiente precisam ser coerentes entre si; o sistema é deduzido quando faltar. */
    private Contexto resolverContexto(UUID sistemaId, UUID versaoId, UUID ambienteId, PontoAtencao atual) {
        Versao versao = null;
        if (versaoId != null) {
            versao = versaoRepository.findById(versaoId)
                    .orElseThrow(() -> new RegraNegocioException("Versão não encontrada", "versaoId"));
        }
        Ambiente ambiente = null;
        if (ambienteId != null) {
            ambiente = ambienteRepository.findById(ambienteId)
                    .orElseThrow(() -> new RegraNegocioException("Ambiente não encontrado", "ambienteId"));
        }
        Sistema sistema = null;
        if (sistemaId != null) {
            sistema = sistemaRepository.findById(sistemaId)
                    .orElseThrow(() -> new RegraNegocioException("Sistema não encontrado", "sistemaId"));
        }
        if (sistema == null && versao != null) {
            sistema = versao.getSistema();
        }
        if (sistema == null && ambiente != null) {
            sistema = ambiente.getSistema();
        }
        if (sistema != null) {
            if (versao != null && !versao.getSistema().getId().equals(sistema.getId())) {
                throw new RegraNegocioException("A versão selecionada não pertence a este sistema", "versaoId");
            }
            if (ambiente != null && !ambiente.getSistema().getId().equals(sistema.getId())) {
                throw new RegraNegocioException("O ambiente selecionado não pertence a este sistema", "ambienteId");
            }
        }

        // Novos vínculos só com itens ativos; vínculos já existentes são preservados no histórico.
        UUID sistemaAtual = atual == null || atual.getSistema() == null ? null : atual.getSistema().getId();
        if (sistema != null && !sistema.isAtivo() && !sistema.getId().equals(sistemaAtual)) {
            throw new RegraNegocioException("Selecione um sistema ativo", "sistemaId");
        }
        UUID versaoAtual = atual == null || atual.getVersao() == null ? null : atual.getVersao().getId();
        if (versao != null && !versao.isAtivo() && !versao.getId().equals(versaoAtual)) {
            throw new RegraNegocioException("Selecione uma versão ativa", "versaoId");
        }
        UUID ambienteAtual = atual == null || atual.getAmbiente() == null ? null : atual.getAmbiente().getId();
        if (ambiente != null && !ambiente.isAtivo() && !ambiente.getId().equals(ambienteAtual)) {
            throw new RegraNegocioException("Selecione um ambiente ativo", "ambienteId");
        }
        return new Contexto(sistema, versao, ambiente);
    }
}
