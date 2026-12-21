package br.com.qahelper.controller;

import br.com.qahelper.dto.AnotacaoAvulsaRequest;
import br.com.qahelper.dto.AnotacaoAvulsaResponse;
import br.com.qahelper.dto.TagResponse;
import br.com.qahelper.service.AnotacaoAvulsaService;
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
@RequestMapping("/api/anotacoes-avulsas")
public class AnotacaoAvulsaController {

    private final AnotacaoAvulsaService service;

    public AnotacaoAvulsaController(AnotacaoAvulsaService service) {
        this.service = service;
    }

    @GetMapping
    public List<AnotacaoAvulsaResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) UUID sistemaId,
            @RequestParam(required = false) String tag,
            @RequestParam(defaultValue = "false") boolean somenteFixadas) {
        return service.listar(busca, sistemaId, tag, somenteFixadas);
    }

    @GetMapping("/tags")
    public List<TagResponse> tags() {
        return service.tags();
    }

    @GetMapping("/{id}")
    public AnotacaoAvulsaResponse obter(@PathVariable UUID id) {
        return service.obter(id);
    }

    @PostMapping
    public ResponseEntity<AnotacaoAvulsaResponse> criar(@Valid @RequestBody AnotacaoAvulsaRequest req) {
        AnotacaoAvulsaResponse criada = service.criar(req);
        return ResponseEntity.created(URI.create("/api/anotacoes-avulsas/" + criada.id())).body(criada);
    }

    @PutMapping("/{id}")
    public AnotacaoAvulsaResponse atualizar(@PathVariable UUID id, @Valid @RequestBody AnotacaoAvulsaRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/fixar")
    public AnotacaoAvulsaResponse fixar(@PathVariable UUID id) {
        return service.fixar(id, true);
    }

    @PatchMapping("/{id}/desafixar")
    public AnotacaoAvulsaResponse desafixar(@PathVariable UUID id) {
        return service.fixar(id, false);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable UUID id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
