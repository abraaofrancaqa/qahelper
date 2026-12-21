package br.com.qahelper.controller;

import br.com.qahelper.dto.DependenciaResponse;
import br.com.qahelper.dto.SistemaRequest;
import br.com.qahelper.dto.SistemaResponse;
import br.com.qahelper.entity.TipoAplicacao;
import br.com.qahelper.service.SistemaService;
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
@RequestMapping("/api/sistemas")
public class SistemaController {

    private final SistemaService service;

    public SistemaController(SistemaService service) {
        this.service = service;
    }

    @GetMapping
    public List<SistemaResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) TipoAplicacao tipo,
            @RequestParam(defaultValue = "ativos") String status) {
        return service.listar(busca, tipo, status);
    }

    @GetMapping("/{id}")
    public SistemaResponse obter(@PathVariable UUID id) {
        return service.obter(id);
    }

    @GetMapping("/{id}/dependencias")
    public DependenciaResponse dependencias(@PathVariable UUID id) {
        return service.dependencias(id);
    }

    @PostMapping
    public ResponseEntity<SistemaResponse> criar(@Valid @RequestBody SistemaRequest req) {
        SistemaResponse criado = service.criar(req);
        return ResponseEntity.created(URI.create("/api/sistemas/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public SistemaResponse atualizar(@PathVariable UUID id, @Valid @RequestBody SistemaRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/inativar")
    public SistemaResponse inativar(@PathVariable UUID id) {
        return service.inativar(id);
    }

    @PatchMapping("/{id}/reativar")
    public SistemaResponse reativar(@PathVariable UUID id) {
        return service.reativar(id);
    }
}
