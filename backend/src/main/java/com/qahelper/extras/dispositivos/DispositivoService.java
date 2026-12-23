package com.qahelper.extras.dispositivos;

import com.qahelper.extras.dispositivos.dto.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class DispositivoService {

    private static final Pattern SENSITIVE = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token|token\\s*[:=])"
    );

    private final DispositivoRepository repository;
    private final JdbcTemplate jdbcTemplate;

    public DispositivoService(DispositivoRepository repository, JdbcTemplate jdbcTemplate) {
        this.repository = repository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public List<DispositivoResponse> listar(
        TipoDispositivo tipo, PlataformaDispositivo plataforma, Boolean ativo, String busca
    ) {
        return repository.search(tipo, plataforma, ativo, busca == null ? null : busca.trim())
            .stream()
            .map(DispositivoResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public DispositivoResponse buscarPorId(Long id) {
        return DispositivoResponse.from(findOrThrow(id));
    }

    @Transactional
    public DispositivoResponse criar(DispositivoRequest req) {
        String nome = req.nome().trim();
        String versaoSo = normalizeBlank(req.versaoSo());
        String identificador = normalizeBlank(req.identificador());
        String obs = normalizeBlank(req.observacoesMd());
        boolean ativo = req.ativo() == null || req.ativo();

        validateNoSecrets(identificador, "identificador");
        validateNoSecrets(obs, "observações");
        validateUniqueness(null, nome, req.tipo(), req.plataforma(), ativo);

        Dispositivo d = new Dispositivo();
        d.setNome(nome);
        d.setTipo(req.tipo());
        d.setPlataforma(req.plataforma());
        d.setVersaoSo(versaoSo);
        d.setIdentificador(identificador);
        d.setObservacoesMd(obs);
        d.setAtivo(ativo);

        return DispositivoResponse.from(repository.save(d));
    }

    @Transactional
    public DispositivoResponse atualizar(Long id, DispositivoRequest req) {
        Dispositivo d = findOrThrow(id);
        String nome = req.nome().trim();
        String versaoSo = normalizeBlank(req.versaoSo());
        String identificador = normalizeBlank(req.identificador());
        String obs = normalizeBlank(req.observacoesMd());
        boolean ativo = req.ativo() == null ? d.getAtivo() : req.ativo();

        validateNoSecrets(identificador, "identificador");
        validateNoSecrets(obs, "observações");
        validateUniqueness(id, nome, req.tipo(), req.plataforma(), ativo);

        d.setNome(nome);
        d.setTipo(req.tipo());
        d.setPlataforma(req.plataforma());
        d.setVersaoSo(versaoSo);
        d.setIdentificador(identificador);
        d.setObservacoesMd(obs);
        d.setAtivo(ativo);

        return DispositivoResponse.from(repository.save(d));
    }

    @Transactional
    public DispositivoResponse alterarStatus(Long id, boolean ativo) {
        Dispositivo d = findOrThrow(id);
        if (ativo) {
            validateUniqueness(id, d.getNome(), d.getTipo(), d.getPlataforma(), true);
        }
        d.setAtivo(ativo);
        return DispositivoResponse.from(repository.save(d));
    }

    @Transactional(readOnly = true)
    public long contarVinculos(Long id) {
        findOrThrow(id);
        long total = 0L;
        total += countIfColumnExists("execucoes_teste", "dispositivo_id", id);
        total += countIfColumnExists("bugs", "dispositivo_id", id);
        return total;
    }

    private Dispositivo findOrThrow(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dispositivo não encontrado."));
    }

    private void validateUniqueness(
        Long excludeId, String nome, TipoDispositivo tipo, PlataformaDispositivo plataforma, boolean ativo
    ) {
        if (!ativo) return;
        boolean dup = excludeId == null
            ? repository.existsByNomeIgnoreCaseAndTipoAndPlataformaAndAtivoTrue(nome, tipo, plataforma)
            : repository.existsByNomeIgnoreCaseAndTipoAndPlataformaAndAtivoTrueAndIdNot(nome, tipo, plataforma, excludeId);
        if (dup) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Já existe um dispositivo ativo com este nome, tipo e plataforma."
            );
        }
    }

    private void validateNoSecrets(String text, String campo) {
        if (text != null && SENSITIVE.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Credenciais ou tokens não são permitidos em " + campo + "."
            );
        }
    }

    private long countIfColumnExists(String table, String column, Long id) {
        Boolean exists = jdbcTemplate.queryForObject(
            """
            SELECT EXISTS (
                SELECT 1 FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = ? AND column_name = ?
            )
            """,
            Boolean.class, table, column
        );
        if (!Boolean.TRUE.equals(exists)) return 0L;
        Long count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM " + table + " WHERE " + column + " = ?",
            Long.class, id
        );
        return count == null ? 0L : count;
    }

    private String normalizeBlank(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }
}
