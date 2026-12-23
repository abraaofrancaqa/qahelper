package com.qahelper.extras.ambientes;

import com.qahelper.extras.ambientes.dto.AmbienteRequest;
import com.qahelper.extras.ambientes.dto.AmbienteResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class AmbienteService {

    private static final Pattern SENSITIVE_TEXT_PATTERN = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token|token\\s*[:=])"
    );

    private static final Pattern SENSITIVE_QUERY_PATTERN = Pattern.compile(
        "(?i)([?&](token|api_key|apikey|key|secret|password|senha|auth|access_token)=)"
    );

    private final AmbienteRepository repository;

    public AmbienteService(AmbienteRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<AmbienteResponse> listar(Long sistemaId, TipoAmbiente tipo, Boolean ativo, String busca) {
        return repository.search(sistemaId, tipo, ativo, busca == null ? null : busca.trim())
            .stream()
            .map(AmbienteResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<AmbienteResponse> listarAtivos(Long sistemaId) {
        List<Ambiente> list = (sistemaId != null)
            ? repository.findBySistemaIdAndAtivoTrueOrderByCodigoAsc(sistemaId)
            : repository.findByAtivoTrueOrderBySistemaIdAscCodigoAsc();
        return list.stream().map(AmbienteResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public AmbienteResponse buscarPorId(Long id) {
        return AmbienteResponse.from(findOrThrow(id));
    }

    @Transactional
    public AmbienteResponse criar(AmbienteRequest req) {
        String nome = req.nome().trim();
        String codigo = req.codigo().trim().toUpperCase();
        String baseUrl = normalizeBlank(req.baseUrl());
        String descricaoMd = normalizeBlank(req.descricaoMd());
        boolean ativo = req.ativo() == null || req.ativo();

        validateBaseUrl(baseUrl);
        validateNoSecrets(descricaoMd, "descrição");
        validateUniqueness(null, req.sistemaId(), codigo, ativo);

        Ambiente entity = new Ambiente();
        entity.setSistemaId(req.sistemaId());
        entity.setNome(nome);
        entity.setCodigo(codigo);
        entity.setTipo(req.tipo());
        entity.setBaseUrl(baseUrl);
        entity.setDescricaoMd(descricaoMd);
        entity.setAtivo(ativo);

        return AmbienteResponse.from(repository.save(entity));
    }

    @Transactional
    public AmbienteResponse atualizar(Long id, AmbienteRequest req) {
        Ambiente entity = findOrThrow(id);
        String nome = req.nome().trim();
        String codigo = req.codigo().trim().toUpperCase();
        String baseUrl = normalizeBlank(req.baseUrl());
        String descricaoMd = normalizeBlank(req.descricaoMd());
        boolean ativo = req.ativo() == null ? entity.getAtivo() : req.ativo();

        validateBaseUrl(baseUrl);
        validateNoSecrets(descricaoMd, "descrição");
        validateUniqueness(id, req.sistemaId(), codigo, ativo);

        entity.setSistemaId(req.sistemaId());
        entity.setNome(nome);
        entity.setCodigo(codigo);
        entity.setTipo(req.tipo());
        entity.setBaseUrl(baseUrl);
        entity.setDescricaoMd(descricaoMd);
        entity.setAtivo(ativo);

        return AmbienteResponse.from(repository.save(entity));
    }

    @Transactional
    public AmbienteResponse alterarStatus(Long id, boolean ativo) {
        Ambiente entity = findOrThrow(id);
        if (ativo) {
            validateUniqueness(id, entity.getSistemaId(), entity.getCodigo(), true);
        }
        entity.setAtivo(ativo);
        return AmbienteResponse.from(repository.save(entity));
    }

    private Ambiente findOrThrow(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ambiente não encontrado."));
    }

    private void validateUniqueness(Long excludeId, Long sistemaId, String codigo, boolean ativo) {
        if (!ativo) return;
        boolean exists = (excludeId == null)
            ? repository.existsByAtivoTrueAndSistemaIdAndCodigoIgnoreCase(sistemaId, codigo)
            : repository.existsByAtivoTrueAndSistemaIdAndCodigoIgnoreCaseAndIdNot(sistemaId, codigo, excludeId);
        if (exists) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Já existe um ambiente ativo com o código '" + codigo + "' neste sistema."
            );
        }
    }

    private void validateBaseUrl(String baseUrl) {
        if (baseUrl == null) return;
        try {
            URI uri = URI.create(baseUrl);
            if (uri.getScheme() == null || (!uri.getScheme().equalsIgnoreCase("http") && !uri.getScheme().equalsIgnoreCase("https"))
                || uri.getHost() == null || uri.getHost().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "URL base inválida. Informe uma URL http:// ou https:// válida.");
            }
            if (uri.getUserInfo() != null && !uri.getUserInfo().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Por segurança, não informe usuário/senha na URL base.");
            }
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "URL base malformada.");
        }
        if (SENSITIVE_QUERY_PATTERN.matcher(baseUrl).find() || SENSITIVE_TEXT_PATTERN.matcher(baseUrl).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Por segurança, não informe tokens, senhas ou chaves na URL base."
            );
        }
    }

    private void validateNoSecrets(String text, String fieldLabel) {
        if (text != null && SENSITIVE_TEXT_PATTERN.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Por segurança, não informe senhas, tokens ou credenciais na " + fieldLabel + "."
            );
        }
    }

    private String normalizeBlank(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
