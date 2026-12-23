package com.qahelper.extras.sistemas;

import com.qahelper.extras.sistemas.dto.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.net.URI;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class SistemaService {
    private static final Pattern SENSITIVE = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token|token\\s*[:=])"
    );
    private final SistemaRepository repository;
    private final JdbcTemplate jdbcTemplate;

    public SistemaService(SistemaRepository repository, JdbcTemplate jdbcTemplate) {
        this.repository = repository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public List<SistemaResponse> listar(String busca, TipoAplicacao tipo, Boolean ativo) {
        return repository.search(busca == null ? null : busca.trim(), tipo, ativo).stream().map(SistemaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<SistemaResponse> listarAtivos() {
        return repository.findByAtivoTrueOrderByIdAsc().stream().map(SistemaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public SistemaResponse buscarPorId(Long id) {
        return SistemaResponse.from(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public DependenciasSistemaResponse consultarDependencias(Long id) {
        findOrThrow(id);
        return new DependenciasSistemaResponse(
            id,
            countIfTableExists("ambientes", id),
            countIfTableExists("versoes", id),
            countIfTableExists("modulos_testes", id),
            countIfTableExists("casos_teste", id),
            countIfTableExists("bugs", id),
            countIfTableExists("apis_sistema", id)
        );
    }

    @Transactional
    public SistemaResponse criar(SistemaRequest req) {
        String nome = req.nome().trim();
        String sigla = req.sigla().trim().toUpperCase();
        String repoUrl = normalizeBlank(req.repositorioUrl());
        String descMd = normalizeBlank(req.descricaoMd());
        boolean ativo = req.ativo() == null || req.ativo();

        validateRepoUrl(repoUrl);
        validateNoSecrets(descMd);
        validateUniqueness(null, nome, sigla, ativo);

        Sistema s = new Sistema();
        s.setNome(nome);
        s.setSigla(sigla);
        s.setTipoAplicacao(req.tipoAplicacao());
        s.setRepositorioUrl(repoUrl);
        s.setDescricaoMd(descMd);
        s.setAtivo(ativo);
        return SistemaResponse.from(repository.save(s));
    }

    @Transactional
    public SistemaResponse atualizar(Long id, SistemaRequest req) {
        Sistema s = findOrThrow(id);
        String nome = req.nome().trim();
        String sigla = req.sigla().trim().toUpperCase();
        String repoUrl = normalizeBlank(req.repositorioUrl());
        String descMd = normalizeBlank(req.descricaoMd());
        boolean ativo = req.ativo() == null ? s.getAtivo() : req.ativo();

        validateRepoUrl(repoUrl);
        validateNoSecrets(descMd);
        validateUniqueness(id, nome, sigla, ativo);

        s.setNome(nome);
        s.setSigla(sigla);
        s.setTipoAplicacao(req.tipoAplicacao());
        s.setRepositorioUrl(repoUrl);
        s.setDescricaoMd(descMd);
        s.setAtivo(ativo);
        return SistemaResponse.from(repository.save(s));
    }

    @Transactional
    public SistemaResponse alterarStatus(Long id, boolean ativo) {
        Sistema s = findOrThrow(id);
        if (ativo) validateUniqueness(id, s.getNome(), s.getSigla(), true);
        s.setAtivo(ativo);
        return SistemaResponse.from(repository.save(s));
    }

    private Sistema findOrThrow(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));
    }

    private void validateUniqueness(Long excludeId, String nome, String sigla, boolean ativo) {
        if (!ativo) return;
        boolean nomeDup = excludeId == null ? repository.existsByAtivoTrueAndNomeIgnoreCase(nome) : repository.existsByAtivoTrueAndNomeIgnoreCaseAndIdNot(nome, excludeId);
        if (nomeDup) throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um sistema ativo com este nome.");
        boolean siglaDup = excludeId == null ? repository.existsByAtivoTrueAndSiglaIgnoreCase(sigla) : repository.existsByAtivoTrueAndSiglaIgnoreCaseAndIdNot(sigla, excludeId);
        if (siglaDup) throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um sistema ativo com esta sigla.");
    }

    private void validateRepoUrl(String url) {
        if (url == null) return;
        URI uri = URI.create(url);
        if (uri.getScheme() == null || (!uri.getScheme().equalsIgnoreCase("http") && !uri.getScheme().equalsIgnoreCase("https")) || uri.getHost() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "URL do repositório inválida.");
        }
        if (uri.getUserInfo() != null || SENSITIVE.matcher(url).find()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Credenciais ou tokens não são permitidos na URL.");
        }
    }

    private void validateNoSecrets(String text) {
        if (text != null && SENSITIVE.matcher(text).find()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Credenciais ou tokens não são permitidos na descrição.");
        }
    }

    private long countIfTableExists(String table, Long sistemaId) {
        Boolean exists = jdbcTemplate.queryForObject(
            "SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ?)",
            Boolean.class, table
        );
        if (!Boolean.TRUE.equals(exists)) return 0L;
        Long count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + table + " WHERE sistema_id = ?", Long.class, sistemaId);
        return count == null ? 0L : count;
    }

    private String normalizeBlank(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }
}