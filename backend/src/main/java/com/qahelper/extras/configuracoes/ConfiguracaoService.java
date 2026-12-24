package com.qahelper.extras.configuracoes;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.qahelper.extras.configuracoes.dto.ConfiguracaoRequest;
import com.qahelper.extras.configuracoes.dto.ConfiguracaoResponse;
import com.qahelper.extras.configuracoes.dto.ExportacaoRequest;
import com.qahelper.extras.configuracoes.dto.ExportacaoResponse;
import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.sistemas.SistemaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class ConfiguracaoService {

    private static final String SCHEMA_VERSION = "1.0.0";
    private static final String APP_VERSION = "0.1.0";

    private static final Pattern SENSITIVE_VALUE = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token|token\\s*[:=])"
    );

    private static final List<String> MODULOS_VALIDOS = List.of(
        "cadastros_base",
        "testes",
        "bugs",
        "atividades",
        "anotacoes",
        "documentos",
        "relatorios",
        "massa_de_dados",
        "integracoes"
    );

    private final ConfiguracaoRepository repository;
    private final SistemaRepository sistemaRepository;
    private final ObjectMapper objectMapper;

    public ConfiguracaoService(
        ConfiguracaoRepository repository,
        SistemaRepository sistemaRepository,
        ObjectMapper objectMapper
    ) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ConfiguracaoResponse> listar(EscopoConfiguracao escopo, Long sistemaId, String busca) {
        String termo = busca == null ? null : busca.trim();
        return repository.search(escopo, sistemaId, termo)
            .stream()
            .map(ConfiguracaoResponse::from)
            .toList();
    }

    @Transactional
    public ConfiguracaoResponse salvar(Long id, ConfiguracaoRequest req) {
        validateJson(req.valorJson());
        validateNoSecrets(req.valorJson(), "valor_json");
        validateNoSecrets(req.observacoesMd(), "observações");

        Sistema sistema = null;
        if (req.sistemaId() != null) {
            sistema = sistemaRepository.findById(req.sistemaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));
        }

        Configuracao config = id != null
            ? repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Configuração não encontrada."))
            : new Configuracao();

        String responsavel = normalizeBlank(req.atualizadoPor());
        config.setChave(req.chave().trim());
        config.setEscopo(req.escopo());
        config.setSistema(sistema);
        config.setValorJson(req.valorJson().trim());
        config.setObservacoesMd(normalizeBlank(req.observacoesMd()));
        config.setAtualizadoPor(responsavel != null ? responsavel : "qa-user");

        return ConfiguracaoResponse.from(repository.save(config));
    }

    @Transactional(readOnly = true)
    public ExportacaoResponse exportar(ExportacaoRequest req) {
        List<String> modulosSolicitados = resolverModulos(req);
        if (modulosSolicitados.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Selecione ao menos um módulo válido para exportação."
            );
        }

        List<ConfiguracaoResponse> configs = repository.findAll()
            .stream()
            .map(ConfiguracaoResponse::from)
            .toList();

        List<Map<String, Object>> configsExport = new ArrayList<>();
        int mascarados = 0;

        for (ConfiguracaoResponse cfg : configs) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", cfg.id());
            item.put("chave", cfg.chave());
            item.put("escopo", cfg.escopo());
            item.put("sistemaId", cfg.sistemaId());
            item.put("sistemaSigla", cfg.sistemaSigla());
            item.put("observacoes_md", cfg.observacoesMd());
            item.put("atualizadoPor", cfg.atualizadoPor());
            item.put("atualizadoEm", cfg.atualizadoEm());

            String valorJson = cfg.valorJson();
            if (valorJson != null && SENSITIVE_VALUE.matcher(valorJson).find()) {
                item.put("valor_json", "***MASKED***");
                mascarados++;
            } else {
                item.put("valor_json", valorJson);
            }
            configsExport.add(item);
        }

        Map<String, Integer> contagens = new LinkedHashMap<>();
        for (String mod : modulosSolicitados) {
            contagens.put(mod, "cadastros_base".equals(mod) ? configsExport.size() : 0);
        }

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("configuracoes", configsExport);

        String scope = req.fullSnapshot() ? "FULL_SNAPSHOT" : "PARTIAL";
        return new ExportacaoResponse(
            SCHEMA_VERSION,
            Instant.now().toString(),
            APP_VERSION,
            scope,
            modulosSolicitados,
            contagens,
            mascarados,
            mascarados > 0,
            data
        );
    }

    private List<String> resolverModulos(ExportacaoRequest req) {
        if (req.fullSnapshot() || req.modulos() == null || req.modulos().isEmpty()) {
            return MODULOS_VALIDOS;
        }
        List<String> filtrados = req.modulos().stream()
            .filter(MODULOS_VALIDOS::contains)
            .distinct()
            .toList();
        return filtrados.isEmpty() ? Collections.emptyList() : filtrados;
    }

    private void validateJson(String json) {
        try {
            objectMapper.readTree(json);
        } catch (Exception e) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "O campo valor_json deve conter um JSON válido."
            );
        }
    }

    private void validateNoSecrets(String text, String campo) {
        if (text != null && SENSITIVE_VALUE.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Credenciais ou tokens em texto plano não são permitidos em " + campo + "."
            );
        }
    }

    private String normalizeBlank(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
