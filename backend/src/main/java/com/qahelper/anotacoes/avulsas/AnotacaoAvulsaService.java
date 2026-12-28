package com.qahelper.anotacoes.avulsas;

import com.qahelper.anotacoes.avulsas.dto.AnotacaoAvulsaRequest;
import com.qahelper.anotacoes.avulsas.dto.AnotacaoAvulsaResponse;
import com.qahelper.extras.sistemas.SistemaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class AnotacaoAvulsaService {

    private static final Pattern SENSITIVE_PATTERN = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token)"
    );

    private final AnotacaoAvulsaRepository repository;
    private final SistemaRepository sistemaRepository;

    public AnotacaoAvulsaService(
        AnotacaoAvulsaRepository repository,
        SistemaRepository sistemaRepository
    ) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
    }

    @Transactional(readOnly = true)
    public List<AnotacaoAvulsaResponse> listar(Long sistemaId, Boolean fixada, String tag, String q) {
        String tagNorm = tag != null && !tag.isBlank() ? tag.trim().toLowerCase(Locale.ROOT) : null;
        String qNorm = q != null && !q.isBlank() ? q.trim().toLowerCase(Locale.ROOT) : null;

        return repository.search(sistemaId, fixada).stream()
            .filter(a -> {
                if (tagNorm != null) {
                    boolean temTag = a.getTagsJson().stream()
                        .anyMatch(t -> t != null && t.toLowerCase(Locale.ROOT).equals(tagNorm));
                    if (!temTag) return false;
                }
                if (qNorm != null) {
                    String tagsConcat = String.join(" ", a.getTagsJson()).toLowerCase(Locale.ROOT);
                    String titulo = a.getTitulo() != null ? a.getTitulo().toLowerCase(Locale.ROOT) : "";
                    String conteudo = a.getConteudoMd() != null ? a.getConteudoMd().toLowerCase(Locale.ROOT) : "";
                    if (!titulo.contains(qNorm) && !conteudo.contains(qNorm) && !tagsConcat.contains(qNorm)) {
                        return false;
                    }
                }
                return true;
            })
            .map(AnotacaoAvulsaResponse::from)
            .toList();
    }

    @Transactional
    public AnotacaoAvulsaResponse salvar(Long id, AnotacaoAvulsaRequest req) {
        validateNoSecrets(req.conteudoMd());

        AnotacaoAvulsa entity = id != null
            ? repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Anotação não encontrada."))
            : new AnotacaoAvulsa();

        entity.setTitulo(req.titulo().trim());
        entity.setConteudoMd(req.conteudoMd().trim());
        entity.setFixada(Boolean.TRUE.equals(req.fixada()));
        entity.setTagsJson(normalizeTags(req.tags()));

        entity.setSistema(req.sistemaId() != null
            ? sistemaRepository.findById(req.sistemaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."))
            : null);

        return AnotacaoAvulsaResponse.from(repository.save(entity));
    }

    @Transactional
    public AnotacaoAvulsaResponse alternarFixada(Long id) {
        AnotacaoAvulsa entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Anotação não encontrada."));
        entity.setFixada(!entity.isFixada());
        return AnotacaoAvulsaResponse.from(repository.save(entity));
    }

    @Transactional
    public void excluir(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Anotação não encontrada.");
        }
        repository.deleteById(id);
    }

    private List<String> normalizeTags(List<String> raw) {
        if (raw == null) return List.of();
        return raw.stream()
            .filter(t -> t != null && !t.isBlank())
            .map(t -> t.trim().toLowerCase(Locale.ROOT))
            .distinct()
            .toList();
    }

    private void validateNoSecrets(String text) {
        if (text != null && SENSITIVE_PATTERN.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Credenciais ou tokens em texto plano não são permitidos em conteudo_md."
            );
        }
    }
}