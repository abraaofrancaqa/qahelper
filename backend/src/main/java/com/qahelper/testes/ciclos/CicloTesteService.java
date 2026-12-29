package com.qahelper.testes.ciclos;

import com.qahelper.extras.ambientes.Ambiente;
import com.qahelper.extras.ambientes.AmbienteRepository;
import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.sistemas.SistemaRepository;
import com.qahelper.extras.versoes.Versao;
import com.qahelper.extras.versoes.VersaoRepository;
import com.qahelper.testes.ciclos.dto.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
public class CicloTesteService {

    private final CicloTesteRepository repository;
    private final SistemaRepository sistemaRepository;
    private final VersaoRepository versaoRepository;
    private final AmbienteRepository ambienteRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public CicloTesteService(
        CicloTesteRepository repository,
        SistemaRepository sistemaRepository,
        VersaoRepository versaoRepository,
        AmbienteRepository ambienteRepository
    ) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.versaoRepository = versaoRepository;
        this.ambienteRepository = ambienteRepository;
    }

    @Transactional(readOnly = true)
    public List<CicloTesteResponse> listar(
        Long sistemaId,
        Long versaoId,
        Long ambienteId,
        StatusCiclo status,
        OrigemCiclo origem,
        String q
    ) {
        String qNorm = q != null && !q.isBlank() ? q.trim().toLowerCase(Locale.ROOT) : null;
        return repository.buscar(sistemaId, versaoId, ambienteId, status, origem).stream()
            .filter(c -> {
                if (qNorm == null) return true;
                return c.getCodigo().toLowerCase(Locale.ROOT).contains(qNorm)
                    || c.getNome().toLowerCase(Locale.ROOT).contains(qNorm)
                    || (c.getExternalRunId() != null && c.getExternalRunId().toLowerCase(Locale.ROOT).contains(qNorm));
            })
            .map(CicloTesteResponse::from)
            .toList();
    }

    @Transactional
    public CicloTesteResponse criar(CicloTesteRequest req) {
        Sistema sistema = sistemaRepository.findById(req.sistemaId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));
        Versao versao = versaoRepository.findById(req.versaoId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Versão não encontrada."));
        Ambiente ambiente = ambienteRepository.findById(req.ambienteId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ambiente não encontrado."));

        String extId = normalizarExternalRunId(req.externalRunId());
        if (extId != null) {
            var existente = repository.findByExternalRunId(extId);
            if (existente.isPresent()) {
                return CicloTesteResponse.from(existente.get());
            }
        }

        CicloTeste entity = new CicloTeste();
        entity.setCodigo(reservarProximoCodigo());
        entity.setNome(req.nome().trim());
        entity.setSistema(sistema);
        entity.setVersao(versao);
        entity.setAmbiente(ambiente);
        entity.setSuiteId(req.suiteId());
        entity.setOrigem(req.origem() != null ? req.origem() : OrigemCiclo.MANUAL);
        entity.setStatus(req.status() != null ? req.status() : StatusCiclo.RASCUNHO);
        entity.setExternalRunId(extId);
        entity.setResumoMd(req.resumoMd());
        entity.setAtivo(req.ativo() == null ? true : req.ativo());

        if (entity.getStatus() == StatusCiclo.EM_EXECUCAO && entity.getIniciadoEm() == null) {
            entity.setIniciadoEm(Instant.now());
        }

        return CicloTesteResponse.from(repository.save(entity));
    }

    @Transactional
    public CicloTesteResponse atualizar(Long id, CicloTesteRequest req) {
        CicloTeste entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ciclo de teste não encontrado."));

        Sistema sistema = sistemaRepository.findById(req.sistemaId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));
        Versao versao = versaoRepository.findById(req.versaoId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Versão não encontrada."));
        Ambiente ambiente = ambienteRepository.findById(req.ambienteId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ambiente não encontrado."));

        entity.setNome(req.nome().trim());
        entity.setSistema(sistema);
        entity.setVersao(versao);
        entity.setAmbiente(ambiente);
        entity.setSuiteId(req.suiteId());
        if (req.origem() != null) entity.setOrigem(req.origem());
        if (req.status() != null) {
            entity.setStatus(req.status());
            if (req.status() == StatusCiclo.EM_EXECUCAO && entity.getIniciadoEm() == null) {
                entity.setIniciadoEm(Instant.now());
            }
            if (req.status() == StatusCiclo.CONCLUIDO) {
                entity.setFinalizadoEm(Instant.now());
            }
        }
        entity.setResumoMd(req.resumoMd());
        if (req.ativo() != null) entity.setAtivo(req.ativo());

        return CicloTesteResponse.from(repository.save(entity));
    }

    @Transactional
    public CicloTesteResponse dispararAutomacao(DispararAutomacaoRequest req) {
        String extId = normalizarExternalRunId(req.externalRunId());
        if (extId != null) {
            var existente = repository.findByExternalRunId(extId);
            if (existente.isPresent()) {
                return CicloTesteResponse.from(existente.get());
            }
        }

        Sistema sistema = sistemaRepository.findById(req.sistemaId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));
        Versao versao = versaoRepository.findById(req.versaoId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Versão não encontrada."));
        Ambiente ambiente = ambienteRepository.findById(req.ambienteId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ambiente não encontrado."));

        CicloTeste ciclo = new CicloTeste();
        ciclo.setCodigo(reservarProximoCodigo());
        ciclo.setNome(req.nome().trim());
        ciclo.setSistema(sistema);
        ciclo.setVersao(versao);
        ciclo.setAmbiente(ambiente);
        ciclo.setSuiteId(req.suiteId());
        ciclo.setOrigem(OrigemCiclo.AUTOMACAO);
        ciclo.setExternalRunId(extId != null ? extId : "RUN-" + ciclo.getCodigo() + "-" + Instant.now().toEpochMilli());
        ciclo.setResumoMd(req.resumoMd());
        ciclo.setStatus(StatusCiclo.AGENDADO);
        ciclo.setIniciadoEm(Instant.now());

        ciclo = repository.save(ciclo);
        return executarDisparoWebhook(ciclo, req.pipelineKey(), req.webhookUrl());
    }

    @Transactional
    public CicloTesteResponse reprocessarDisparo(Long id, String pipelineKey, String webhookUrl) {
        CicloTeste ciclo = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ciclo de teste não encontrado."));
        ciclo.setMotivoFalha(null);
        ciclo.setStatus(StatusCiclo.AGENDADO);
        if (ciclo.getIniciadoEm() == null) {
            ciclo.setIniciadoEm(Instant.now());
        }
        return executarDisparoWebhook(ciclo, pipelineKey != null ? pipelineKey : "default", webhookUrl);
    }

    @Transactional
    public CicloTesteResponse processarCallback(CallbackCicloRequest req) {
        CicloTeste ciclo;
        if (req.cicloId() != null) {
            ciclo = repository.findById(req.cicloId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ciclo não encontrado para callback."));
        } else if (req.externalRunId() != null && !req.externalRunId().isBlank()) {
            ciclo = repository.findByExternalRunId(req.externalRunId().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "external_run_id não encontrado para callback."));
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe cicloId ou externalRunId no callback.");
        }

        ciclo.setStatus(req.status());
        if (req.motivoFalha() != null) {
            ciclo.setMotivoFalha(sanitizarMotivo(req.motivoFalha()));
        }
        if (req.resumoMd() != null && !req.resumoMd().isBlank()) {
            String atual = ciclo.getResumoMd() != null ? ciclo.getResumoMd() + "\n\n" : "";
            ciclo.setResumoMd(atual + req.resumoMd().trim());
        }
        if (req.status() == StatusCiclo.CONCLUIDO || req.status() == StatusCiclo.FALHA_DISPARO) {
            ciclo.setFinalizadoEm(Instant.now());
        }
        return CicloTesteResponse.from(repository.save(ciclo));
    }

    @Transactional
    public void inativar(Long id) {
        CicloTeste ciclo = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ciclo de teste não encontrado."));
        ciclo.setAtivo(false);
        repository.save(ciclo);
    }

    private CicloTesteResponse executarDisparoWebhook(CicloTeste ciclo, String pipelineKey, String webhookUrl) {
        if (webhookUrl == null || webhookUrl.isBlank()) {
            ciclo.setStatus(StatusCiclo.EM_EXECUCAO);
            ciclo.setMotivoFalha(null);
            return CicloTesteResponse.from(repository.save(ciclo));
        }

        try {
            URI uri = URI.create(webhookUrl.trim());
            if (!"http".equalsIgnoreCase(uri.getScheme()) && !"https".equalsIgnoreCase(uri.getScheme())) {
                throw new IllegalArgumentException("Esquema de webhook inválido.");
            }
            String versaoLabel = ciclo.getVersao() != null ? ciclo.getVersao().getNome() : "";
            String body = """
                {"cicloCodigo":"%s","externalRunId":"%s","pipeline":"%s","sistema":"%s","versao":"%s","ambiente":"%s"}
                """.formatted(
                ciclo.getCodigo(),
                ciclo.getExternalRunId(),
                pipelineKey,
                ciclo.getSistema().getSigla(),
                versaoLabel,
                ciclo.getAmbiente().getNome()
            );

            HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
            HttpRequest request = HttpRequest.newBuilder(uri)
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                ciclo.setStatus(StatusCiclo.EM_EXECUCAO);
                ciclo.setMotivoFalha(null);
            } else {
                ciclo.setStatus(StatusCiclo.FALHA_DISPARO);
                ciclo.setMotivoFalha("Webhook retornou HTTP " + response.statusCode());
            }
        } catch (Exception ex) {
            ciclo.setStatus(StatusCiclo.FALHA_DISPARO);
            ciclo.setMotivoFalha(sanitizarMotivo(ex.getMessage()));
        }

        return CicloTesteResponse.from(repository.save(ciclo));
    }

    private String reservarProximoCodigo() {
        int ano = LocalDate.now().getYear();
        Number proximo = (Number) entityManager.createNativeQuery("""
            INSERT INTO ciclos_teste_sequencias (ano, ultimo_numero, atualizado_em)
            VALUES (?1, 1, NOW())
            ON CONFLICT (ano)
            DO UPDATE SET
                ultimo_numero = ciclos_teste_sequencias.ultimo_numero + 1,
                atualizado_em = NOW()
            RETURNING ultimo_numero
            """)
            .setParameter(1, ano)
            .getSingleResult();

        long seq = proximo.longValue();
        String numero = seq < 1000 ? String.format("%03d", seq) : Long.toString(seq);
        return "CIC-" + ano + "-" + numero;
    }

    private String normalizarExternalRunId(String raw) {
        if (raw == null || raw.isBlank()) return null;
        return raw.trim();
    }

    private String sanitizarMotivo(String msg) {
        if (msg == null || msg.isBlank()) return "Falha ao disparar automação.";
        String limpo = msg.replaceAll("(?i)(token|bearer|secret|key|password)=[^&\\s]+", "$1=[REDACTED]");
        return limpo.length() > 380 ? limpo.substring(0, 380) : limpo;
    }
}