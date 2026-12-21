package br.com.qahelper.service;

import br.com.qahelper.dto.AnotacaoAvulsaRequest;
import br.com.qahelper.dto.AnotacaoAvulsaResponse;
import br.com.qahelper.dto.TagResponse;
import br.com.qahelper.entity.AnotacaoAvulsa;
import br.com.qahelper.entity.Sistema;
import br.com.qahelper.exception.RecursoNaoEncontradoException;
import br.com.qahelper.exception.RegraNegocioException;
import br.com.qahelper.repository.AnotacaoAvulsaRepository;
import br.com.qahelper.repository.SistemaRepository;
import br.com.qahelper.util.SegredoDetector;
import jakarta.persistence.criteria.JoinType;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Predicate;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AnotacaoAvulsaService {

    private static final Pattern TAG = Pattern.compile("^[\\p{L}\\p{N}][\\p{L}\\p{N}_.-]{0,29}$");
    private static final int MAX_TAGS = 20;

    private final AnotacaoAvulsaRepository repository;
    private final SistemaRepository sistemaRepository;

    public AnotacaoAvulsaService(AnotacaoAvulsaRepository repository, SistemaRepository sistemaRepository) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
    }

    /**
     * Sistema é filtrado no banco; busca, tag e fixadas são aplicadas em memória (o volume de notas de um
     * time de QA é pequeno e a busca precisa olhar título, tags e conteúdo juntos). Fixadas vêm primeiro.
     */
    @Transactional(readOnly = true)
    public List<AnotacaoAvulsaResponse> listar(String busca, UUID sistemaId, String tag, boolean somenteFixadas) {
        Specification<AnotacaoAvulsa> spec = (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("sistema", JoinType.LEFT);
            }
            return cb.conjunction();
        };
        if (sistemaId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("sistema").get("id"), sistemaId));
        }

        Predicate<AnotacaoAvulsa> filtro = n -> true;
        if (somenteFixadas) {
            filtro = filtro.and(AnotacaoAvulsa::isFixada);
        }
        if (tag != null && !tag.isBlank()) {
            String alvo = tag.trim().toLowerCase(Locale.ROOT).replaceFirst("^#", "");
            filtro = filtro.and(n -> n.getTags().contains(alvo));
        }
        if (busca != null && !busca.isBlank()) {
            String[] termos = busca.trim().toLowerCase(Locale.ROOT).split("\\s+");
            filtro = filtro.and(n -> {
                String palheiro = (n.getTitulo() + "\n" + String.join(" ", n.getTags()) + "\n" + n.getConteudoMd())
                        .toLowerCase(Locale.ROOT);
                for (String t : termos) {
                    if (!palheiro.contains(t)) {
                        return false;
                    }
                }
                return true;
            });
        }

        Comparator<AnotacaoAvulsa> ordem = Comparator
                .comparing(AnotacaoAvulsa::isFixada, Comparator.reverseOrder())
                .thenComparing(AnotacaoAvulsa::getAtualizadoEm, Comparator.reverseOrder());

        return repository.findAll(spec).stream().filter(filtro).sorted(ordem).map(AnotacaoAvulsaResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public List<TagResponse> tags() {
        Map<String, Long> contagem = repository.findAll().stream()
                .flatMap(n -> n.getTags().stream())
                .collect(Collectors.groupingBy(t -> t, Collectors.counting()));
        return contagem.entrySet().stream()
                .map(e -> new TagResponse(e.getKey(), e.getValue()))
                .sorted(Comparator.comparingLong(TagResponse::quantidade).reversed().thenComparing(TagResponse::tag))
                .toList();
    }

    @Transactional(readOnly = true)
    public AnotacaoAvulsaResponse obter(UUID id) {
        return AnotacaoAvulsaResponse.de(buscar(id));
    }

    @Transactional
    public AnotacaoAvulsaResponse criar(AnotacaoAvulsaRequest req) {
        AnotacaoAvulsa n = new AnotacaoAvulsa();
        aplicar(n, req);
        return AnotacaoAvulsaResponse.de(repository.saveAndFlush(n));
    }

    @Transactional
    public AnotacaoAvulsaResponse atualizar(UUID id, AnotacaoAvulsaRequest req) {
        AnotacaoAvulsa n = buscar(id);
        aplicar(n, req);
        return AnotacaoAvulsaResponse.de(repository.saveAndFlush(n));
    }

    @Transactional
    public AnotacaoAvulsaResponse fixar(UUID id, boolean fixada) {
        AnotacaoAvulsa n = buscar(id);
        n.setFixada(fixada);
        return AnotacaoAvulsaResponse.de(repository.saveAndFlush(n));
    }

    /** Notas avulsas não têm vínculo estrutural: a exclusão é física, com confirmação na tela. */
    @Transactional
    public void excluir(UUID id) {
        repository.delete(buscar(id));
    }

    private AnotacaoAvulsa buscar(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Anotação não encontrada"));
    }

    private void aplicar(AnotacaoAvulsa n, AnotacaoAvulsaRequest req) {
        validarSegredos(req);

        Sistema sistema = null;
        if (req.sistemaId() != null) {
            sistema = sistemaRepository.findById(req.sistemaId())
                    .orElseThrow(() -> new RegraNegocioException("Sistema não encontrado", "sistemaId"));
            boolean mudou = n.getSistema() == null || !n.getSistema().getId().equals(sistema.getId());
            if (mudou && !sistema.isAtivo()) {
                throw new RegraNegocioException("Selecione um sistema ativo", "sistemaId");
            }
        }

        n.setTitulo(req.titulo().trim());
        n.setSistema(sistema);
        n.setTags(normalizarTags(req.tags()));
        n.setConteudoMd(req.conteudoMd());
        n.setFixada(Boolean.TRUE.equals(req.fixada()));
    }

    /** Regra de segurança global: nada de senhas, tokens ou Authorization: Bearer em campos Markdown. */
    private void validarSegredos(AnotacaoAvulsaRequest req) {
        SegredoDetector.detectar(req.conteudoMd()).ifPresent(motivo -> {
            throw new RegraNegocioException("O conteúdo parece conter " + motivo
                    + ". Remova o segredo ou troque por um marcador, como <TOKEN>", "conteudoMd");
        });
        SegredoDetector.detectar(req.titulo()).ifPresent(motivo -> {
            throw new RegraNegocioException("O título parece conter " + motivo + ". Remova o segredo", "titulo");
        });
    }

    private List<String> normalizarTags(List<String> brutas) {
        if (brutas == null) {
            return new ArrayList<>();
        }
        LinkedHashSet<String> tags = new LinkedHashSet<>();
        for (String bruta : brutas) {
            if (bruta == null) {
                continue;
            }
            String tag = bruta.trim().toLowerCase(Locale.ROOT);
            if (tag.startsWith("#")) {
                tag = tag.substring(1);
            }
            if (tag.isEmpty()) {
                continue;
            }
            if (!TAG.matcher(tag).matches()) {
                throw new RegraNegocioException("Tag inválida: \"" + bruta.trim()
                        + "\". Use letras, números, ponto, hífen ou _ (até 30 caracteres)", "tags");
            }
            tags.add(tag);
        }
        if (tags.size() > MAX_TAGS) {
            throw new RegraNegocioException("Use no máximo " + MAX_TAGS + " tags", "tags");
        }
        return new ArrayList<>(tags);
    }
}
