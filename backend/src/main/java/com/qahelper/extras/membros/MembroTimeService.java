package com.qahelper.extras.membros;

import com.qahelper.extras.membros.dto.MembroTimeRequest;
import com.qahelper.extras.membros.dto.MembroTimeResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.regex.Pattern;

@Service
public class MembroTimeService {

    private static final Pattern SENSITIVE_PATTERN = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|token\\s*[:=])"
    );

    private final MembroTimeRepository repository;

    public MembroTimeService(MembroTimeRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<MembroTimeResponse> listar(String busca, PapelMembro papel, Boolean ativo) {
        return repository.search(busca == null ? null : busca.trim(), papel, ativo)
            .stream()
            .map(MembroTimeResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<MembroTimeResponse> listarAtivosParaDaily() {
        return repository.findByAtivoTrueOrderByIdAsc()
            .stream()
            .map(MembroTimeResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public MembroTimeResponse buscarPorId(Long id) {
        return MembroTimeResponse.from(findOrThrow(id));
    }

    @Transactional
    public MembroTimeResponse criar(MembroTimeRequest req) {
        String nome = req.nome().trim();
        String email = normalizeBlank(req.email());
        String obs = normalizeBlank(req.observacoesMd());
        boolean ativo = req.ativo() == null || req.ativo();

        validateNoSecrets(obs);
        validateUniqueness(null, nome, email, req.papel(), ativo);

        MembroTime entity = new MembroTime();
        entity.setNome(nome);
        entity.setEmail(email);
        entity.setPapel(req.papel());
        entity.setFrenteAtuacao(normalizeBlank(req.frenteAtuacao()));
        entity.setObservacoesMd(obs);
        entity.setAtivo(ativo);

        return MembroTimeResponse.from(repository.save(entity));
    }

    @Transactional
    public MembroTimeResponse atualizar(Long id, MembroTimeRequest req) {
        MembroTime entity = findOrThrow(id);
        String nome = req.nome().trim();
        String email = normalizeBlank(req.email());
        String obs = normalizeBlank(req.observacoesMd());
        boolean ativo = req.ativo() == null ? entity.getAtivo() : req.ativo();

        validateNoSecrets(obs);
        validateUniqueness(id, nome, email, req.papel(), ativo);

        entity.setNome(nome);
        entity.setEmail(email);
        entity.setPapel(req.papel());
        entity.setFrenteAtuacao(normalizeBlank(req.frenteAtuacao()));
        entity.setObservacoesMd(obs);
        entity.setAtivo(ativo);

        return MembroTimeResponse.from(repository.save(entity));
    }

    @Transactional
    public MembroTimeResponse alterarStatus(Long id, boolean ativo) {
        MembroTime entity = findOrThrow(id);
        if (ativo) {
            validateUniqueness(id, entity.getNome(), entity.getEmail(), entity.getPapel(), true);
        }
        entity.setAtivo(ativo);
        return MembroTimeResponse.from(repository.save(entity));
    }

    private MembroTime findOrThrow(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Membro do time não encontrado."));
    }

    private void validateUniqueness(Long excludeId, String nome, String email, PapelMembro papel, boolean ativo) {
        if (!ativo) {
            return;
        }
        if (email != null) {
            boolean emailExists = (excludeId == null)
                ? repository.existsByAtivoTrueAndEmailIgnoreCase(email)
                : repository.existsByAtivoTrueAndEmailIgnoreCaseAndIdNot(email, excludeId);
            if (emailExists) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um membro ativo com este e-mail.");
            }
        }
        boolean nomePapelExists = (excludeId == null)
            ? repository.existsByAtivoTrueAndNomeIgnoreCaseAndPapel(nome, papel)
            : repository.existsByAtivoTrueAndNomeIgnoreCaseAndPapelAndIdNot(nome, papel, excludeId);
        if (nomePapelExists) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um membro ativo com o mesmo nome e papel.");
        }
    }

    private void validateNoSecrets(String text) {
        if (text != null && SENSITIVE_PATTERN.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Por segurança, não informe senhas, tokens ou credenciais nas observações."
            );
        }
    }

    private String normalizeBlank(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
