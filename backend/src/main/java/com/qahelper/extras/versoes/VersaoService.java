package com.qahelper.extras.versoes;

import com.qahelper.extras.sistemas.Sistema;
import com.qahelper.extras.sistemas.SistemaRepository;
import com.qahelper.extras.versoes.dto.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class VersaoService {

    private static final Pattern SENSITIVE = Pattern.compile(
        "(?i)(password|senha|bearer\\s+[a-z0-9._-]+|api[_-]?key|client[_-]?secret|access[_-]?token|token\\s*[:=])"
    );

    private final VersaoRepository repository;
    private final SistemaRepository sistemaRepository;

    public VersaoService(VersaoRepository repository, SistemaRepository sistemaRepository) {
        this.repository = repository;
        this.sistemaRepository = sistemaRepository;
    }

    @Transactional(readOnly = true)
    public List<VersaoResponse> listar(Long sistemaId, StatusVersao status, Boolean ativo, String busca) {
        return repository.search(sistemaId, status, ativo, busca == null ? null : busca.trim())
            .stream()
            .map(VersaoResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public VersaoResponse buscarPorId(Long id) {
        return VersaoResponse.from(findOrThrow(id));
    }

    @Transactional
    public VersaoResponse criar(VersaoRequest req) {
        Sistema sistema = findSistemaOrThrow(req.sistemaId());
        String codigo = req.codigoVersao().trim();
        String nome = normalizeBlank(req.nome());
        String notas = normalizeBlank(req.notasMd());
        StatusVersao status = req.status();
        boolean ativo = req.ativo() == null || req.ativo();

        validateNoSecrets(notas);
        validateUniqueness(null, sistema.getId(), codigo, ativo);

        LocalDate dataLiberacao = req.dataLiberacao();
        if (status == StatusVersao.LIBERADA) {
            if (!Boolean.TRUE.equals(req.dataLiberacao() != null ? true : null) && dataLiberacao == null) {
                dataLiberacao = LocalDate.now();
            }
        }

        Versao v = new Versao();
        v.setSistema(sistema);
        v.setCodigoVersao(codigo);
        v.setNome(nome);
        v.setStatus(status);
        v.setDataPrevistaRelease(req.dataPrevistaRelease());
        v.setDataLiberacao(dataLiberacao);
        v.setNotasMd(notas);
        v.setAtivo(ativo);

        return VersaoResponse.from(repository.save(v));
    }

    @Transactional
    public VersaoResponse atualizar(Long id, VersaoRequest req) {
        Versao v = findOrThrow(id);
        Sistema sistema = findSistemaOrThrow(req.sistemaId());
        String codigo = req.codigoVersao().trim();
        String nome = normalizeBlank(req.nome());
        String notas = normalizeBlank(req.notasMd());
        StatusVersao status = req.status();
        boolean ativo = req.ativo() == null ? v.getAtivo() : req.ativo();

        validateNoSecrets(notas);
        validateUniqueness(id, sistema.getId(), codigo, ativo);

        LocalDate dataLiberacao = req.dataLiberacao() != null ? req.dataLiberacao() : v.getDataLiberacao();
        if (status == StatusVersao.LIBERADA && dataLiberacao == null) {
            dataLiberacao = LocalDate.now();
        }

        v.setSistema(sistema);
        v.setCodigoVersao(codigo);
        v.setNome(nome);
        v.setStatus(status);
        v.setDataPrevistaRelease(req.dataPrevistaRelease());
        v.setDataLiberacao(dataLiberacao);
        v.setNotasMd(notas);
        v.setAtivo(ativo);

        return VersaoResponse.from(repository.save(v));
    }

    @Transactional
    public VersaoResponse alterarStatus(Long id, VersaoStatusRequest req) {
        Versao v = findOrThrow(id);
        StatusVersao novoStatus = req.status();

        if (novoStatus == StatusVersao.LIBERADA) {
            if (!Boolean.TRUE.equals(req.confirmarLiberacao())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Confirmação obrigatória para mover a versão para LIBERADA."
                );
            }
            v.setDataLiberacao(req.dataLiberacao() != null ? req.dataLiberacao() : LocalDate.now());
            v.setAtivo(true);
            validateUniqueness(id, v.getSistema().getId(), v.getCodigoVersao(), true);
        } else if (novoStatus == StatusVersao.ARQUIVADA) {
            v.setAtivo(false);
        }

        v.setStatus(novoStatus);
        return VersaoResponse.from(repository.save(v));
    }

    private Versao findOrThrow(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Versão não encontrada."));
    }

    private Sistema findSistemaOrThrow(Long sistemaId) {
        return sistemaRepository.findById(sistemaId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sistema não encontrado."));
    }

    private void validateUniqueness(Long excludeId, Long sistemaId, String codigo, boolean ativo) {
        if (!ativo) return;
        boolean dup = excludeId == null
            ? repository.existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrue(sistemaId, codigo)
            : repository.existsBySistemaIdAndCodigoVersaoIgnoreCaseAndAtivoTrueAndIdNot(sistemaId, codigo, excludeId);
        if (dup) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Já existe uma versão ativa com este código para o sistema selecionado."
            );
        }
    }

    private void validateNoSecrets(String text) {
        if (text != null && SENSITIVE.matcher(text).find()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Credenciais ou tokens não são permitidos nas notas da versão."
            );
        }
    }

    private String normalizeBlank(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }
}
