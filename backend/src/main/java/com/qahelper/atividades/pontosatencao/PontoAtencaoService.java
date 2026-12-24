package com.qahelper.atividades.pontosatencao;

import com.qahelper.atividades.pontosatencao.dto.PontoAtencaoRequest;
import com.qahelper.atividades.pontosatencao.dto.PontoAtencaoResponse;
import com.qahelper.extras.ambientes.AmbienteRepository;
import com.qahelper.extras.membros.MembroTimeRepository;
import com.qahelper.extras.sistemas.SistemaRepository;
import com.qahelper.extras.versoes.VersaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.regex.Pattern;

@Service
public class PontoAtencaoService {

    private static final Pattern SENSITIVE_PATTERN = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token)"
    );

    private final PontoAtencaoRepository repository;
    private final SistemaRepository sistemaRepository;
    private final VersaoRepository versaoRepository;
    private final AmbienteRepository ambienteRepository;
    private final MembroTimeRepository membroTimeRepository;

    public PontoAtencaoService(
        PontoAtencaoRepository repository,
        SistemaRepository sistemaRepository,
        VersaoRepository versaoRepository,
        AmbienteRepository ambienteRepository,
        MembroTimeRepository membroTimeRepository
    ) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.versaoRepository = versaoRepository;
        this.ambienteRepository = ambienteRepository;
        this.membroTimeRepository = membroTimeRepository;
    }

    @Transactional(readOnly = true)
    public List<PontoAtencaoResponse> listar(
        StatusPontoAtencao status,
        Long sistemaId,
        Long versaoId,
        SeveridadePontoAtencao severidade
    ) {
        return repository.search(status, sistemaId, versaoId, severidade)
            .stream()
            .map(PontoAtencaoResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<PontoAtencaoResponse> listarParaDaily() {
        return repository.findForDaily(
            List.of(StatusPontoAtencao.ABERTO, StatusPontoAtencao.EM_TRATAMENTO)
        ).stream().map(PontoAtencaoResponse::from).toList();
    }

    @Transactional
    public PontoAtencaoResponse salvar(Long id, PontoAtencaoRequest req) {
        validateNoSecrets(req.detalhesMd());

        PontoAtencao entity = id != null
            ? repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ponto de atenção não encontrado."))
            : new PontoAtencao();

        entity.setTitulo(req.titulo().trim());
        entity.setSeveridade(req.severidade());
        entity.setStatus(req.status() != null ? req.status() : StatusPontoAtencao.ABERTO);
        entity.setOrigemAtividadeId(req.origemAtividadeId());
        entity.setDetalhesMd(req.detalhesMd().trim());

        entity.setSistema(req.sistemaId() != null
            ? sistemaRepository.findById(req.sistemaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."))
            : null);

        entity.setVersao(req.versaoId() != null
            ? versaoRepository.findById(req.versaoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Versão não encontrada."))
            : null);

        entity.setAmbiente(req.ambienteId() != null
            ? ambienteRepository.findById(req.ambienteId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ambiente não encontrado."))
            : null);

        entity.setResponsavel(req.responsavelId() != null
            ? membroTimeRepository.findById(req.responsavelId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Responsável não encontrado."))
            : null);

        return PontoAtencaoResponse.from(repository.save(entity));
    }

    @Transactional
    public PontoAtencaoResponse atualizarStatus(Long id, StatusPontoAtencao status) {
        PontoAtencao entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ponto de atenção não encontrado."));
        entity.setStatus(status);
        return PontoAtencaoResponse.from(repository.save(entity));
    }

    @Transactional
    public void excluir(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ponto de atenção não encontrado.");
        }
        repository.deleteById(id);
    }

    private void validateNoSecrets(String text) {
        if (text != null && SENSITIVE_PATTERN.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Credenciais ou tokens em texto plano não são permitidos em detalhes_md."
            );
        }
    }
}