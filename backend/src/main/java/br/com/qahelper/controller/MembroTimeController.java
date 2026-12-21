package br.com.qahelper.controller;

import br.com.qahelper.dto.MembroDependenciaResponse;
import br.com.qahelper.dto.MembroRequest;
import br.com.qahelper.dto.MembroResponse;
import br.com.qahelper.entity.PapelMembro;
import br.com.qahelper.service.MembroTimeService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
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
@RequestMapping("/api/membros")
public class MembroTimeController {

    private final MembroTimeService service;

    public MembroTimeController(MembroTimeService service) {
        this.service = service;
    }

    @GetMapping
    public List<MembroResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) PapelMembro papel,
            @RequestParam(defaultValue = "ativos") String status,
            @RequestParam(defaultValue = "nome") String ordem) {
        return service.listar(busca, papel, status, ordem);
    }

    @GetMapping("/{id}")
    public MembroResponse obter(@PathVariable Long id) {
        return service.obter(id);
    }

    @GetMapping("/{id}/dependencias")
    public MembroDependenciaResponse dependencias(@PathVariable Long id) {
        return service.dependencias(id);
    }

    @PostMapping
    public ResponseEntity<MembroResponse> criar(@Valid @RequestBody MembroRequest req) {
        MembroResponse criado = service.criar(req);
        return ResponseEntity.created(URI.create("/api/membros/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public MembroResponse atualizar(@PathVariable Long id, @Valid @RequestBody MembroRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/inativar")
    public MembroResponse inativar(@PathVariable Long id) {
        return service.inativar(id);
    }

    @PatchMapping("/{id}/reativar")
    public MembroResponse reativar(@PathVariable Long id) {
        return service.reativar(id);
    }
}
