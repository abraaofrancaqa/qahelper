package br.com.qahelper.controller;

import br.com.qahelper.dto.PontoAtencaoRapidoRequest;
import br.com.qahelper.dto.PontoAtencaoRequest;
import br.com.qahelper.dto.PontoAtencaoResponse;
import br.com.qahelper.dto.PontoAtencaoStatusRequest;
import br.com.qahelper.entity.SeveridadePonto;
import br.com.qahelper.entity.StatusPonto;
import br.com.qahelper.service.PontoAtencaoService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pontos-atencao")
public class PontoAtencaoController {

    private final PontoAtencaoService service;

    public PontoAtencaoController(PontoAtencaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<PontoAtencaoResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) StatusPonto status,
            @RequestParam(required = false) SeveridadePonto severidade,
            @RequestParam(required = false) UUID sistemaId,
            @RequestParam(required = false) UUID versaoId,
            @RequestParam(required = false) UUID ambienteId,
            @RequestParam(required = false) Long responsavelId,
            @RequestParam(defaultValue = "false") boolean incluirEncerrados) {
        return service.listar(busca, status, severidade, sistemaId, versaoId, ambienteId, responsavelId, incluirEncerrados);
    }

    /** Seletor do botão "Pontos de atenção" da daily: ABERTO / EM_TRATAMENTO por severidade. */
    @GetMapping("/abertos")
    public List<PontoAtencaoResponse> abertos(
            @RequestParam(required = false) String busca,
            @RequestParam(defaultValue = "50") int limite) {
        return service.abertos(busca, limite);
    }

    @GetMapping("/{id}")
    public PontoAtencaoResponse obter(@PathVariable UUID id) {
        return service.obter(id);
    }

    @PostMapping
    public ResponseEntity<PontoAtencaoResponse> criar(@Valid @RequestBody PontoAtencaoRequest req) {
        PontoAtencaoResponse criado = service.criar(req);
        return ResponseEntity.created(URI.create("/api/pontos-atencao/" + criado.id())).body(criado);
    }

    /** Botão "+ Ponto de Atenção" da daily: cria CRITICA / ABERTO e, por padrão, a atividade correspondente. */
    @PostMapping("/rapido")
    public ResponseEntity<PontoAtencaoResponse> criarRapido(@Valid @RequestBody PontoAtencaoRapidoRequest req) {
        PontoAtencaoResponse criado = service.criarRapido(req);
        return ResponseEntity.created(URI.create("/api/pontos-atencao/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public PontoAtencaoResponse atualizar(@PathVariable UUID id, @Valid @RequestBody PontoAtencaoRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    public PontoAtencaoResponse alterarStatus(@PathVariable UUID id, @Valid @RequestBody PontoAtencaoStatusRequest req) {
        return service.alterarStatus(id, req.status());
    }
}
