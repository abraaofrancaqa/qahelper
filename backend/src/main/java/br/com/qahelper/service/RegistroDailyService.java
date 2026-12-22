package br.com.qahelper.service;

import br.com.qahelper.dto.RegistroDailyRequest;
import br.com.qahelper.dto.RegistroDailyResponse;
import br.com.qahelper.dto.RegistroDailyResumoResponse;
import br.com.qahelper.entity.Atividade;
import br.com.qahelper.entity.PontoAtencao;
import br.com.qahelper.entity.RegistroDaily;
import br.com.qahelper.entity.Sistema;
import br.com.qahelper.entity.Versao;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.AtividadeRepository;
import br.com.qahelper.repository.PontoAtencaoRepository;
import br.com.qahelper.repository.RegistroDailyRepository;
import br.com.qahelper.repository.SistemaRepository;
import br.com.qahelper.repository.VersaoRepository;
import br.com.qahelper.util.SegredoDetector;
import jakarta.persistence.criteria.JoinType;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RegistroDailyService {

    private final RegistroDailyRepository repository;
    private final SistemaRepository sistemaRepository;
    private final VersaoRepository versaoRepository;
    private final AtividadeRepository atividadeRepository;
    private final PontoAtencaoRepository pontoRepository;

    public RegistroDailyService(RegistroDailyRepository repository, SistemaRepository sistemaRepository,
                                VersaoRepository versaoRepository, AtividadeRepository atividadeRepository,
                                PontoAtencaoRepository pontoRepository) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.versaoRepository = versaoRepository;
        this.atividadeRepository = atividadeRepository;
        this.pontoRepository = pontoRepository;
    }

    /** Resumos para a árvore ANO → MÊS → DIA. Mais recentes primeiro. */
    @Transactional(readOnly = true)
    public List<RegistroDailyResumoResponse> listar(String busca, UUID sistemaId, UUID versaoId) {
        Specification<RegistroDaily> spec = (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("sistema", JoinType.LEFT);
                root.fetch("versao", JoinType.LEFT);
            }
            return cb.conjunction();
        };
        if (sistemaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("sistema").get("id"), sistemaId));
        }
        if (versaoId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("versao").get("id"), versaoId));
        }
        if (busca != null && !busca.isBlank()) {
            String like = "%" + busca.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("conteudoMd")), like));
        }

        Sort ordem = Sort.by(Sort.Order.desc("dataReferencia"), Sort.Order.desc("atualizadoEm"));
        return repository.findAll(spec, ordem).stream().map(RegistroDailyResumoResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public RegistroDailyResponse obter(UUID id) {
        return RegistroDailyResponse.de(buscar(id));
    }

    @Transactional
    public RegistroDailyResponse criar(RegistroDailyRequest req) {
        RegistroDaily d = new RegistroDaily();
        aplicar(d, req);
        return RegistroDailyResponse.de(repository.saveAndFlush(d));
    }

    @Transactional
    public RegistroDailyResponse atualizar(UUID id, RegistroDailyRequest req) {
        RegistroDaily d = buscar(id);
        aplicar(d, req);
        return RegistroDailyResponse.de(repository.saveAndFlush(d));
    }

    /** A daily não tem vínculo estrutural com outros cadastros: exclusão física, com confirmação na tela. */
    @Transactional
    public void excluir(UUID id) {
        repository.delete(buscar(id));
    }

    private RegistroDaily buscar(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Registro de daily não encontrado"));
    }

    private void aplicar(RegistroDaily d, RegistroDailyRequest req) {
        // Regra de segurança global: nada de senhas, tokens ou Authorization: Bearer em campos Markdown.
        SegredoDetector.detectar(req.conteudoMd()).ifPresent(motivo -> {
            throw new RegraNegocioException("O conteúdo parece conter " + motivo
                    + ". Remova o segredo ou troque por um marcador, como <TOKEN>", "conteudoMd");
        });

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

        // Novos vínculos só com sistema/versão ativos; vínculos já existentes são preservados no histórico.
        UUID sistemaAtualId = d.getSistema() == null ? null : d.getSistema().getId();
        if (sistema != null && !sistema.isAtivo() && !sistema.getId().equals(sistemaAtualId)) {
            throw new RegraNegocioException("Selecione um sistema ativo", "sistemaId");
        }
        UUID versaoAtualId = d.getVersao() == null ? null : d.getVersao().getId();
        if (versao != null && !versao.isAtivo() && !versao.getId().equals(versaoAtualId)) {
            throw new RegraNegocioException("Selecione uma versão ativa", "versaoId");
        }

        d.setDataReferencia(req.dataReferencia());
        d.setSistema(sistema);
        d.setVersao(versao);
        d.setConteudoMd(req.conteudoMd());

        // Atividades inseridas pelo botão "Atividades" (a lista enviada substitui a anterior).
        List<UUID> ids = req.atividadesIds() == null ? List.of() : req.atividadesIds().stream().distinct().toList();
        List<Atividade> atividades = ids.isEmpty() ? List.of() : atividadeRepository.findAllById(ids);
        if (atividades.size() != ids.size()) {
            throw new RegraNegocioException("Alguma atividade selecionada não existe mais", "atividadesIds");
        }
        d.getAtividades().clear();
        d.getAtividades().addAll(atividades);

        // Pontos de atenção inseridos ou criados rapidamente na daily (a lista enviada substitui a anterior).
        List<UUID> pontoIds = req.pontosAtencaoIds() == null ? List.of() : req.pontosAtencaoIds().stream().distinct().toList();
        List<PontoAtencao> pontos = pontoIds.isEmpty() ? List.of() : pontoRepository.findAllById(pontoIds);
        if (pontos.size() != pontoIds.size()) {
            throw new RegraNegocioException("Algum ponto de atenção selecionado não existe mais", "pontosAtencaoIds");
        }
        d.getPontosAtencao().clear();
        d.getPontosAtencao().addAll(pontos);
    }
}
