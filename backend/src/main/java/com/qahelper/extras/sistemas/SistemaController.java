package com.qahelper.extras.sistemas;

import com.qahelper.extras.sistemas.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/extras/sistemas")
public class SistemaController {
    private final SistemaService service;
    public SistemaController(SistemaService service) { this.service = service; }

    @GetMapping
    public List<SistemaResponse> listar(@RequestParam(required = false) String busca, @RequestParam(required = false) TipoAplicacao tipoAplicacao, @RequestParam(required = false) Boolean ativo) {
        return service.listar(busca, tipoAplicacao, ativo);
    }

    @GetMapping("/ativos")
    public List<SistemaResponse> listarAtivos() { return service.listarAtivos(); }

    @GetMapping("/{id}")
    public SistemaResponse buscarPorId(@PathVariable Long id) { return service.buscarPorId(id); }

    @GetMapping("/{id}/dependencias")
    public DependenciasSistemaResponse dependencias(@PathVariable Long id) { return service.consultarDependencias(id); }

    @PostMapping
    public ResponseEntity<SistemaResponse> criar(@Valid @RequestBody SistemaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(req));
    }

    @PutMapping("/{id}")
    public SistemaResponse atualizar(@PathVariable Long id, @Valid @RequestBody SistemaRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    public SistemaResponse alterarStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return service.alterarStatus(id, body.getOrDefault("ativo", false));
    }
}
