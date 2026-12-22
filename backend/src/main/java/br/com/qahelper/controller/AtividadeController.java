package br.com.qahelper.controller;

import br.com.qahelper.dto.AtividadeRequest;
import br.com.qahelper.dto.AtividadeResponse;
import br.com.qahelper.dto.AtividadeStatusRequest;
import br.com.qahelper.entity.PrioridadeAtividade;
import br.com.qahelper.entity.StatusAtividade;
import br.com.qahelper.service.AtividadeService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping("/api/atividades")
public class AtividadeController {

    private final AtividadeService service;

    public AtividadeController(AtividadeService service) {
        this.service = service;
    }

    @GetMapping
    public List<AtividadeResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) StatusAtividade status,
            @RequestParam(required = false) PrioridadeAtividade prioridade,
            @RequestParam(required = false) UUID sistemaId,
            @RequestParam(required = false) UUID versaoId,
            @RequestParam(required = false) Long membroId) {
        return service.listar(busca, status, prioridade, sistemaId, versaoId, membroId);
    }

    /** Seletor do botão "Atividades" da daily: FINALIZADA, por data_conclusao decrescente. */
    @GetMapping("/finalizadas")
    public List<AtividadeResponse> finalizadas(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) UUID sistemaId,
            @RequestParam(defaultValue = "50") int limite) {
        return service.finalizadas(busca, sistemaId, limite);
    }

    @GetMapping("/{id}")
    public AtividadeResponse obter(@PathVariable UUID id) {
        return service.obter(id);
    }

    @PostMapping
    public ResponseEntity<AtividadeResponse> criar(@Valid @RequestBody AtividadeRequest req) {
        AtividadeResponse criada = service.criar(req);
        return ResponseEntity.created(URI.create("/api/atividades/" + criada.id())).body(criada);
    }

    @PutMapping("/{id}")
    public AtividadeResponse atualizar(@PathVariable UUID id, @Valid @RequestBody AtividadeRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    public AtividadeResponse alterarStatus(@PathVariable UUID id, @Valid @RequestBody AtividadeStatusRequest req) {
        return service.alterarStatus(id, req.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable UUID id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
