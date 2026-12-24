package com.qahelper.atividades.minhasatividades;

import com.qahelper.atividades.minhasatividades.dto.AtividadeRequest;
import com.qahelper.atividades.minhasatividades.dto.AtividadeResponse;
import com.qahelper.extras.membros.MembroTimeRepository;
import com.qahelper.extras.sistemas.SistemaRepository;
import com.qahelper.extras.versoes.VersaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class AtividadeService {

    private static final Pattern SENSITIVE_PATTERN = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token)"
    );

    private final AtividadeRepository repository;
    private final MembroTimeRepository membroRepository;
    private final SistemaRepository sistemaRepository;
    private final VersaoRepository versaoRepository;

    public AtividadeService(
        AtividadeRepository repository,
        MembroTimeRepository membroRepository,
        SistemaRepository sistemaRepository,
        VersaoRepository versaoRepository
    ) {
        this.repository = repository;
        this.membroRepository = membroRepository;
        this.sistemaRepository = sistemaRepository;
        this.versaoRepository = versaoRepository;
    }

    @Transactional(readOnly = true)
    public List<AtividadeResponse> listar(
        StatusAtividade status,
        PrioridadeAtividade prioridade,
        Long membroId,
        Long sistemaId,
        Long versaoId
    ) {
        return repository.search(status, prioridade, membroId, sistemaId, versaoId)
            .stream()
            .map(AtividadeResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<AtividadeResponse> listarParaDaily() {
        return repository.findFinalizadasParaDaily(StatusAtividade.FINALIZADA)
            .stream()
            .map(AtividadeResponse::from)
            .toList();
    }

    @Transactional
    public AtividadeResponse salvar(Long id, AtividadeRequest req) {
        validateNoSecrets(req.descricaoMd());

        Atividade entity = id != null
            ? repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Atividade não encontrada."))
            : new Atividade();

        StatusAtividade novoStatus = req.status() != null ? req.status() : StatusAtividade.A_FAZER;

        entity.setTitulo(req.titulo().trim());
        entity.setPrioridade(req.prioridade());
        entity.setStatus(novoStatus);
        entity.setDescricaoMd(normalizeBlank(req.descricaoMd()));
        entity.setDataConclusao(novoStatus == StatusAtividade.FINALIZADA ? Instant.now() : null);

        entity.setMembro(req.membroId() != null
            ? membroRepository.findById(req.membroId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Membro do time não encontrado."))
            : null);

        entity.setSistema(req.sistemaId() != null
            ? sistemaRepository.findById(req.sistemaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."))
            : null);

        entity.setVersao(req.versaoId() != null
            ? versaoRepository.findById(req.versaoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Versão não encontrada."))
            : null);

        return AtividadeResponse.from(repository.save(entity));
    }

    @Transactional
    public AtividadeResponse atualizarStatus(Long id, StatusAtividade status) {
        Atividade entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Atividade não encontrada."));
        entity.setStatus(status);
        entity.setDataConclusao(status == StatusAtividade.FINALIZADA ? Instant.now() : null);
        return AtividadeResponse.from(repository.save(entity));
    }

    @Transactional
    public void excluir(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Atividade não encontrada.");
        }
        repository.deleteById(id);
    }

    private void validateNoSecrets(String text) {
        if (text != null && SENSITIVE_PATTERN.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Credenciais ou tokens em texto plano não são permitidos em descricao_md."
            );
        }
    }

    private String normalizeBlank(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}