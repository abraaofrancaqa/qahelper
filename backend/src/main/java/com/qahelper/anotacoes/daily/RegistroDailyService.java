package com.qahelper.anotacoes.daily;

import com.qahelper.anotacoes.daily.dto.RegistroDailyRequest;
import com.qahelper.anotacoes.daily.dto.RegistroDailyResponse;
import com.qahelper.extras.membros.MembroTime;
import com.qahelper.extras.membros.MembroTimeRepository;
import com.qahelper.extras.sistemas.SistemaRepository;
import com.qahelper.extras.versoes.VersaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class RegistroDailyService {

    private final RegistroDailyRepository repository;
    private final MembroTimeRepository membroRepository;
    private final SistemaRepository sistemaRepository;
    private final VersaoRepository versaoRepository;

    public RegistroDailyService(
        RegistroDailyRepository repository,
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
    public List<RegistroDailyResponse> listar(Long sistemaId, Long versaoId) {
        return repository.search(sistemaId, versaoId).stream()
            .map(RegistroDailyResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, String> templatePrePreenchido() {
        String linhas = membroRepository.findAll().stream()
            .filter(m -> Boolean.TRUE.equals(m.getAtivo()))
            .sorted(Comparator.comparing(MembroTime::getId))
            .map(m -> {
                String papel = m.getPapel() != null ? m.getPapel().name() : "QA";
                return "- " + m.getNome() + " (" + papel + ") - ";
            })
            .collect(Collectors.joining("\n"));

        String markdown = """
            ### Time (Daily)
            %s

            ### Entregas / Atividades
            -

            ### Pontos de atenção / Riscos
            -

            ### Pontos de report
            """.formatted(linhas.isBlank() ? "- " : linhas).trim();

        return Map.of("conteudoMd", markdown);
    }

    @Transactional
    public RegistroDailyResponse salvar(Long id, RegistroDailyRequest req) {
        RegistroDaily entity = id != null
            ? repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registro de Daily não encontrado."))
            : repository.findByDataReferencia(req.dataReferencia()).orElseGet(RegistroDaily::new);

        entity.setDataReferencia(req.dataReferencia());
        entity.setConteudoMd(req.conteudoMd().trim());
        entity.setAtividadesIds(req.atividadesIds() != null ? req.atividadesIds().stream().distinct().toList() : List.of());
        entity.setPontosAtencaoIds(req.pontosAtencaoIds() != null ? req.pontosAtencaoIds().stream().distinct().toList() : List.of());
        entity.setBugsReportadosIds(req.bugsReportadosIds() != null ? req.bugsReportadosIds().stream().distinct().toList() : List.of());

        entity.setSistema(req.sistemaId() != null
            ? sistemaRepository.findById(req.sistemaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."))
            : null);

        entity.setVersao(req.versaoId() != null
            ? versaoRepository.findById(req.versaoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Versão não encontrada."))
            : null);

        return RegistroDailyResponse.from(repository.save(entity));
    }

    @Transactional
    public void excluir(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Registro de Daily não encontrado.");
        }
        repository.deleteById(id);
    }
}